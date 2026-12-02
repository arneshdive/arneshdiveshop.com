import { and, desc, eq, gte, inArray, isNull, lt, lte, sql } from 'drizzle-orm';
import { db, orderItems, orders, payments } from '@/lib/db';
import { SHOP_TIMEZONE, type PeriodRange } from '@/lib/admin/periods';

/**
 * Sales queries for the admin dashboard / analytics pages.
 *
 * "Sale" = a payment with status 'paid', dated by `payments.paid_at`.
 * Amounts are per currency (IDR via Midtrans, USD via PayPal) and are never
 * summed across currencies. Timestamps are stored as UTC `timestamp` (no tz),
 * so buckets convert UTC → WIB before truncating.
 */

const paidInWindow = (start: Date, end: Date) =>
  and(eq(payments.status, 'paid'), gte(payments.paidAt, start), lt(payments.paidAt, end));

// The timezone is inlined (a constant, not user input): as a bound parameter it
// would appear as two different placeholders in SELECT and GROUP BY, and
// Postgres then refuses to treat them as the same expression.
const WIB = sql.raw(`'${SHOP_TIMEZONE}'`);
const bucketExpr = (unit: 'hour' | 'day') =>
  unit === 'day'
    ? sql<string>`to_char((${payments.paidAt} AT TIME ZONE 'UTC') AT TIME ZONE ${WIB}, 'YYYY-MM-DD')`
    : sql<string>`to_char((${payments.paidAt} AT TIME ZONE 'UTC') AT TIME ZONE ${WIB}, 'YYYY-MM-DD HH24')`;

export type SalesTotals = {
  revenueIdrCents: number;
  revenueUsdCents: number;
  paidOrders: number;
  /** Paid IDR orders only — used for average order value. */
  paidOrdersIdr: number;
};

async function salesTotals(start: Date, end: Date): Promise<SalesTotals> {
  const rows = await db
    .select({
      currency: payments.currency,
      revenue: sql<number>`coalesce(sum(${payments.amountCents}), 0)::bigint`,
      orders: sql<number>`count(distinct ${payments.orderId})::int`,
    })
    .from(payments)
    .where(paidInWindow(start, end))
    .groupBy(payments.currency);

  const idr = rows.find((r) => r.currency === 'IDR');
  const usd = rows.find((r) => r.currency === 'USD');
  return {
    revenueIdrCents: Number(idr?.revenue ?? 0),
    revenueUsdCents: Number(usd?.revenue ?? 0),
    paidOrders: rows.reduce((a, r) => a + Number(r.orders), 0),
    paidOrdersIdr: Number(idr?.orders ?? 0),
  };
}

async function salesByBucket(start: Date, end: Date, unit: 'hour' | 'day') {
  const bucket = bucketExpr(unit);
  const rows = await db
    .select({
      bucket,
      revenueIdr: sql<number>`coalesce(sum(${payments.amountCents}) filter (where ${payments.currency} = 'IDR'), 0)::bigint`,
      orders: sql<number>`count(distinct ${payments.orderId})::int`,
    })
    .from(payments)
    .where(paidInWindow(start, end))
    .groupBy(bucket);
  return new Map(rows.map((r) => [r.bucket, { revenueIdr: Number(r.revenueIdr), orders: Number(r.orders) }]));
}

export type SalesPoint = {
  label: string;
  revenue: number;
  revenuePrev: number;
  orders: number;
  ordersPrev: number;
};

export async function getSalesOverview(range: PeriodRange) {
  const [current, previous, curBuckets, prevBuckets] = await Promise.all([
    salesTotals(range.start, range.end),
    salesTotals(range.prevStart, range.prevEnd),
    salesByBucket(range.start, range.end, range.unit),
    salesByBucket(range.prevStart, range.prevEnd, range.unit),
  ]);

  const series: SalesPoint[] = range.buckets.map((b, i) => {
    const cur = curBuckets.get(b.key);
    const prev = prevBuckets.get(range.prevBuckets[i]!.key);
    return {
      label: b.label,
      revenue: cur?.revenueIdr ?? 0,
      revenuePrev: prev?.revenueIdr ?? 0,
      orders: cur?.orders ?? 0,
      ordersPrev: prev?.orders ?? 0,
    };
  });

  return { current, previous, series };
}

/** Orders waiting on the admin, independent of the selected period. */
export async function getActionItems(now = new Date()) {
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const inTwoHours = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  const [[unshipped], [pending], [expiringSoon], [staleShipped]] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(orders)
      .where(and(eq(orders.status, 'processing'), isNull(orders.trackingNumber))),
    db.select({ n: sql<number>`count(*)::int` }).from(orders).where(eq(orders.status, 'pending_payment')),
    db
      .select({ n: sql<number>`count(distinct ${payments.orderId})::int` })
      .from(payments)
      .innerJoin(orders, eq(orders.id, payments.orderId))
      .where(
        and(
          eq(orders.status, 'pending_payment'),
          eq(payments.status, 'pending'),
          gte(payments.expiredAt, now),
          lte(payments.expiredAt, inTwoHours),
        ),
      ),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(orders)
      .where(and(eq(orders.status, 'shipped'), lt(orders.shippedAt, sevenDaysAgo))),
  ]);

  return {
    unshipped: unshipped?.n ?? 0,
    pendingPayment: pending?.n ?? 0,
    expiringSoon: expiringSoon?.n ?? 0,
    staleShipped: staleShipped?.n ?? 0,
  };
}

export async function getRecentOrders(limit = 5) {
  const rows = await db.query.orders.findMany({
    limit,
    orderBy: [desc(orders.createdAt)],
    columns: {
      id: true,
      orderNumber: true,
      status: true,
      currency: true,
      totalCents: true,
      createdAt: true,
      shippingFirstName: true,
      shippingLastName: true,
    },
  });
  return rows.map((o) => ({
    id: o.id,
    number: o.orderNumber,
    customer: `${o.shippingFirstName} ${o.shippingLastName}`.trim(),
    status: o.status,
    currency: o.currency === 'USD' ? ('USD' as const) : ('IDR' as const),
    totalCents: o.totalCents,
    createdAt: o.createdAt.toISOString(),
  }));
}

/** Best sellers among orders paid in the window (IDR revenue only, units across all currencies). */
export async function getTopProducts(range: PeriodRange, limit = 5) {
  const paidOrderIds = db
    .selectDistinct({ id: payments.orderId })
    .from(payments)
    .where(paidInWindow(range.start, range.end));

  const rows = await db
    .select({
      productId: orderItems.productId,
      name: sql<string>`max(${orderItems.name})`,
      units: sql<number>`sum(${orderItems.quantity})::int`,
      revenueIdr: sql<number>`coalesce(sum(${orderItems.priceCents} * ${orderItems.quantity}) filter (where ${orders.currency} = 'IDR'), 0)::bigint`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(inArray(orderItems.orderId, paidOrderIds))
    .groupBy(orderItems.productId)
    .orderBy(desc(sql`sum(${orderItems.quantity})`))
    .limit(limit);

  return rows.map((r) => ({ ...r, units: Number(r.units), revenueIdr: Number(r.revenueIdr) }));
}
