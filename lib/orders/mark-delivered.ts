import { sql } from 'drizzle-orm';
import { db, orders, orderStatusHistory } from '@/lib/db';
import type { DeliverySource } from './delivery-source';

/**
 * Moves one order from "shipped" to "delivered" and writes the history row in a
 * single statement. Returns false when the order was no longer "shipped" (someone
 * else got there first, or it was cancelled), so callers never overwrite a newer state.
 */
export async function markOrderDelivered(
  orderId: string,
  source: DeliverySource,
  note: string,
  changedBy: string | null = null,
): Promise<boolean> {
  const result = await db.execute(sql`
    WITH updated_order AS (
      UPDATE ${orders}
      SET status = 'delivered'::order_status,
          delivered_at = now() AT TIME ZONE 'UTC',
          delivered_source = ${source}::text,
          shipped_at = coalesce(shipped_at, now() AT TIME ZONE 'UTC'),
          updated_at = now() AT TIME ZONE 'UTC'
      WHERE id = ${orderId} AND status = 'shipped'::order_status
      RETURNING id
    ),
    history AS (
      INSERT INTO ${orderStatusHistory} (id, order_id, status, note, changed_by, source, created_at)
      SELECT ${crypto.randomUUID()}::text, id, 'delivered'::order_status, ${note}::text, ${changedBy}::text, ${source}::text,
             now() AT TIME ZONE 'UTC'
      FROM updated_order
    )
    SELECT id FROM updated_order
  `);
  return result.rows.length > 0;
}
