import type { TrackingSnapshot } from '@/lib/shipping/tracking-types';

const DAY = 24 * 60 * 60 * 1000;

/** Days a parcel may sit in "Dikirim" with no news before the system closes the order. */
export const DEFAULT_AUTO_DELIVERY_DAYS = 10;

export function autoDeliveryDays(raw: string | undefined = process.env.ORDER_AUTO_DELIVERY_DAYS): number {
  const days = Number(raw);
  return Number.isInteger(days) && days >= 3 && days <= 60 ? days : DEFAULT_AUTO_DELIVERY_DAYS;
}

export type AutoDeliveryDecision =
  | { action: 'tracking' }
  | { action: 'auto_timeout' }
  | { action: 'review'; reason: 'returned' | 'exception' }
  | { action: 'wait' };

interface Input {
  now: Date;
  thresholdDays: number;
  shippedAt: Date | null;
  /** When the current resi was assigned; a resi swapped late restarts the clock. */
  shipmentCreatedAt: Date | null;
  snapshot: TrackingSnapshot | null;
}

/** Courier scans carry a date and time in Indonesian local time (WIB, UTC+7). */
function latestScan(snapshot: TrackingSnapshot | null): Date | null {
  let latest: Date | null = null;
  for (const event of snapshot?.events ?? []) {
    if (!event.date) continue;
    const at = new Date(`${event.date}T${event.time ?? '00:00'}${(event.time?.length ?? 0) > 5 ? '' : ':00'}+07:00`);
    if (!Number.isNaN(at.getTime()) && (!latest || at > latest)) latest = at;
  }
  return latest;
}

/**
 * Pure rule for an order that is currently "shipped".
 *  - courier says delivered                      -> close it as `tracking`
 *  - courier says returned / delivery problem    -> never auto-close; a person looks
 *  - otherwise, nothing newer than `thresholdDays` -> close it as `auto_timeout`
 * The clock starts at the latest of: shipped, resi assigned, last courier scan.
 */
export function decideAutoDelivery(input: Input): AutoDeliveryDecision {
  const { now, thresholdDays, shippedAt, shipmentCreatedAt, snapshot } = input;
  if (snapshot?.status === 'delivered') return { action: 'tracking' };
  if (snapshot?.status === 'returned') return { action: 'review', reason: 'returned' };
  if (snapshot?.status === 'exception') return { action: 'review', reason: 'exception' };

  // Without a shipped date there is nothing to count from; leave it to an admin.
  if (!shippedAt) return { action: 'wait' };
  const stamps = [shippedAt, shipmentCreatedAt, latestScan(snapshot)].filter((d): d is Date => d !== null);
  const since = Math.max(...stamps.map((d) => d.getTime()));
  return now.getTime() - since >= thresholdDays * DAY ? { action: 'auto_timeout' } : { action: 'wait' };
}
