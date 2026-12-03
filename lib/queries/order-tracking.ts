import { and, desc, eq, isNotNull, isNull, lte, or, sql } from 'drizzle-orm';
import { db, orders, orderShipments, orderStatusHistory, rateLimits } from '@/lib/db';
import type { Order } from '@/lib/db/schema';
import { rajaongkirClient } from '@/lib/rajaongkir/client';
import type { DomesticCourier } from '@/lib/shipping/couriers';
import { parseTrackingManifest } from '@/lib/shipping/tracking-manifest';
import type { OrderTracking, TrackingLookupState, TrackingSnapshot } from '@/lib/shipping/tracking-types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const JAKARTA_OFFSET = 7 * HOUR;
const dailyLimit = Number(process.env.RAJAONGKIR_TRACKING_DAILY_LIMIT ?? 25);
const trackingBudget = Number.isSafeInteger(dailyLimit) && dailyLimit >= 0 ? dailyLimit : 25;

type Shipment = typeof orderShipments.$inferSelect;
type TrackingOrder = Pick<Order, 'id' | 'status' | 'trackingNumber' | 'trackingCourier' | 'trackingShipmentId' | 'shippingPhone'>;

export async function assignShipment(
  order: TrackingOrder,
  courier: DomesticCourier | 'manual',
  trackingNumber: string,
  adminId: string,
): Promise<boolean> {
  const shipped = order.status === 'processing' && !order.trackingNumber;
  const status = shipped ? 'shipped' : order.status;
  const shipmentId = crypto.randomUUID();

  // A stale admin edit must not insert a shipment or update the order status.
  const updated = await db.execute(sql`
    WITH updated_order AS (
      UPDATE ${orders}
      SET tracking_number = ${trackingNumber},
          tracking_courier = ${courier},
          tracking_shipment_id = ${shipmentId},
          status = ${status}::order_status,
          shipped_at = CASE WHEN ${shipped} THEN coalesce(shipped_at, now() AT TIME ZONE 'UTC') ELSE shipped_at END,
          updated_at = now() AT TIME ZONE 'UTC'
      WHERE id = ${order.id}
        AND status = ${order.status}::order_status
        AND tracking_shipment_id IS NOT DISTINCT FROM ${order.trackingShipmentId}
        AND tracking_number IS NOT DISTINCT FROM ${order.trackingNumber}
      RETURNING id, status
    ),
    shipment AS (
      INSERT INTO ${orderShipments} (id, order_id, courier, tracking_number, previous_courier, previous_tracking_number, changed_by)
      SELECT ${shipmentId}, id, ${courier}, ${trackingNumber}, ${order.trackingCourier}, ${order.trackingNumber}, ${adminId}
      FROM updated_order
      RETURNING id
    ),
    status_history AS (
      INSERT INTO ${orderStatusHistory} (id, order_id, status, note, changed_by, created_at)
      SELECT ${crypto.randomUUID()}, id, status, ${`Nomor resi: ${trackingNumber}`}, ${adminId}, now() AT TIME ZONE 'UTC'
      FROM updated_order
      WHERE ${shipped}
    )
    SELECT id FROM shipment
  `);
  return updated.rows.length > 0;
}

async function reserveTrackingRequest(): Promise<boolean> {
  if (trackingBudget === 0) return false;

  const nextDay = (Math.floor((Date.now() + JAKARTA_OFFSET) / DAY) + 1) * DAY - JAKARTA_OFFSET;
  const resetAt = new Date(nextDay);
  const expired = lte(rateLimits.resetAt, sql`now()`);
  const rows = await db.insert(rateLimits)
    .values({ key: 'shipping:rajaongkir:tracking', count: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`CASE WHEN ${expired} THEN 1 ELSE ${rateLimits.count} + 1 END`,
        resetAt: sql`CASE WHEN ${expired} THEN ${resetAt.toISOString()}::timestamptz ELSE ${rateLimits.resetAt} END`,
      },
      setWhere: or(expired, sql`${rateLimits.count} < ${trackingBudget}`),
    })
    .returning({ key: rateLimits.key });
  return rows.length > 0;
}

async function lookupShipment(
  courier: 'jne' | 'jnt',
  trackingNumber: string,
  shippingPhone: string | null,
): Promise<TrackingSnapshot | TrackingLookupState> {
  const phone = shippingPhone?.replace(/\D/g, '');
  const lastPhoneNumber = phone && phone.length >= 5 ? phone.slice(-5) : undefined;
  if (courier === 'jne' && !lastPhoneNumber) return 'unavailable';

  try {
    const response = await rajaongkirClient.trackWaybill(courier, trackingNumber, lastPhoneNumber, reserveTrackingRequest);
    if (response.status === 404) return 'pending';
    if (!response.ok) return 'unavailable';
    return parseTrackingManifest(await response.json(), courier, trackingNumber);
  } catch {
    return 'unavailable';
  }
}

async function refreshShipment(order: TrackingOrder, shipment: Shipment, courier: 'jne' | 'jnt'): Promise<Shipment> {
  const now = new Date();
  const lease = new Date(now.getTime() + 60_000);
  const [claimed] = await db.update(orderShipments)
    .set({ nextCheckAt: lease })
    .where(and(
      eq(orderShipments.id, shipment.id),
      or(isNull(orderShipments.nextCheckAt), lte(orderShipments.nextCheckAt, now)),
      sql`exists (
        select 1 from ${orders}
        where ${orders.id} = ${order.id}
          and ${orders.trackingShipmentId} = ${shipment.id}
          and ${orders.status} = 'shipped'
      )`,
    ))
    .returning({ id: orderShipments.id });
  if (!claimed) {
    const [latest] = await db.select().from(orderShipments).where(eq(orderShipments.id, shipment.id));
    return latest ?? shipment;
  }

  const lookup = await lookupShipment(courier, shipment.trackingNumber, order.shippingPhone);
  // A temporarily empty manifest should not erase scans we already received.
  const result = typeof lookup !== 'string' && lookup.events.length === 0 && lookup.status === 'waiting' &&
    shipment.snapshot?.events.length ? 'unavailable' : lookup;
  const failed = typeof result === 'string';
  const status = failed ? shipment.snapshot?.status : result.status;
  const elapsed = Date.now();
  const [updated] = await db.update(orderShipments)
    .set({
      snapshot: failed ? shipment.snapshot : result,
      lookupState: failed ? result : null,
      lastUpdatedAt: failed ? shipment.lastUpdatedAt : new Date(elapsed),
      nextCheckAt: new Date(elapsed + (status === 'outForDelivery' ? 6 : 12) * HOUR),
    })
    .where(and(eq(orderShipments.id, shipment.id), eq(orderShipments.nextCheckAt, lease)))
    .returning();
  return updated ?? shipment;
}

export async function getOrderTracking(order: TrackingOrder, trackingNumber: string): Promise<OrderTracking> {
  const fallback: OrderTracking = {
    courier: order.trackingCourier,
    trackingNumber,
    state: 'manual',
    snapshot: null,
    lastUpdatedAt: null,
    changes: [],
  };
  if (!order.trackingShipmentId) return fallback;

  const [[shipment], history] = await Promise.all([
    db.select().from(orderShipments).where(and(
      eq(orderShipments.id, order.trackingShipmentId),
      eq(orderShipments.orderId, order.id),
    )),
    db.select({
      id: orderShipments.id,
      courier: orderShipments.courier,
      previousCourier: orderShipments.previousCourier,
      trackingNumber: orderShipments.trackingNumber,
      createdAt: orderShipments.createdAt,
    }).from(orderShipments).where(and(
      eq(orderShipments.orderId, order.id),
      isNotNull(orderShipments.previousTrackingNumber),
    )).orderBy(desc(orderShipments.createdAt), desc(orderShipments.id)),
  ]);
  if (!shipment) return fallback;

  const { courier } = shipment;
  const supported = courier === 'jne' || courier === 'jnt';
  const terminal = shipment.snapshot?.status === 'delivered' || shipment.snapshot?.status === 'returned';
  const active = order.status === 'shipped';
  const canRefresh = supported && active && !terminal &&
    (!shipment.nextCheckAt || shipment.nextCheckAt.getTime() <= Date.now());
  const current = canRefresh ? await refreshShipment(order, shipment, courier) : shipment;
  const state = !supported ? 'manual'
    : current.lookupState === 'unavailable' && active ? 'unavailable'
    : current.snapshot ? 'tracked'
    : !active ? 'inactive'
    : 'pending';

  return {
    courier,
    trackingNumber: shipment.trackingNumber,
    state,
    snapshot: current.snapshot,
    lastUpdatedAt: current.lastUpdatedAt?.toISOString() ?? null,
    changes: history.map((change) => ({ ...change, createdAt: change.createdAt.toISOString() })),
  };
}
