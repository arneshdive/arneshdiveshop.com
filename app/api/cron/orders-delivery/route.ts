import { NextResponse, type NextRequest } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db, orders, orderShipments } from '@/lib/db';
import { autoDeliveryDays, decideAutoDelivery } from '@/lib/orders/auto-delivery';
import { markOrderDelivered } from '@/lib/orders/mark-delivered';

export const dynamic = 'force-dynamic';

const BATCH = 500;

/**
 * Closes "shipped" orders nobody closed: courier-confirmed deliveries first,
 * then parcels with no news for ORDER_AUTO_DELIVERY_DAYS (default 10). Returned
 * or problem parcels are never closed here; they are only counted for review.
 *
 * Dry run (logs what it would do, changes nothing) unless the env var
 * ORDER_AUTO_DELIVERY_ENABLED is exactly "true".
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const live = process.env.ORDER_AUTO_DELIVERY_ENABLED === 'true';
  const thresholdDays = autoDeliveryDays();
  const now = new Date();

  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      shippedAt: orders.shippedAt,
      shipmentCreatedAt: orderShipments.createdAt,
      snapshot: orderShipments.snapshot,
    })
    .from(orders)
    .leftJoin(orderShipments, eq(orderShipments.id, orders.trackingShipmentId))
    .where(eq(orders.status, 'shipped'))
    .orderBy(asc(orders.shippedAt))
    .limit(BATCH);

  const summary = { live, thresholdDays, checked: rows.length, tracking: 0, autoTimeout: 0, review: 0, skipped: 0 };
  const touched: { order: string; action: string }[] = [];

  for (const row of rows) {
    const decision = decideAutoDelivery({
      now,
      thresholdDays,
      shippedAt: row.shippedAt,
      shipmentCreatedAt: row.shipmentCreatedAt,
      snapshot: row.snapshot,
    });
    if (decision.action === 'wait') { summary.skipped++; continue; }
    if (decision.action === 'review') {
      summary.review++;
      touched.push({ order: row.orderNumber, action: `review:${decision.reason}` });
      continue;
    }

    touched.push({ order: row.orderNumber, action: decision.action });
    if (!live) continue;
    const note = decision.action === 'tracking'
      ? 'Otomatis: kurir melaporkan paket sudah diterima'
      : `Otomatis: ${thresholdDays} hari tanpa pembaruan pengiriman dan belum dikonfirmasi pembeli`;
    try {
      if (await markOrderDelivered(row.id, decision.action, note)) {
        if (decision.action === 'tracking') summary.tracking++; else summary.autoTimeout++;
      }
    } catch (error) {
      console.error(`Auto-delivery failed for ${row.orderNumber}:`, error);
    }
  }

  if (!live) console.log('[orders-delivery] dry run', JSON.stringify({ summary, touched }));
  return NextResponse.json({ ...summary, touched });
}
