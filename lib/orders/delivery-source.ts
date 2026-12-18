/**
 * Who moved an order to "delivered". `tracking` and `auto_timeout` are the
 * system acting on its own; the admin UI flags those so nobody mistakes them
 * for a person's confirmation.
 */
export type DeliverySource = 'admin' | 'customer' | 'tracking' | 'auto_timeout';

/** Same values for the audit trail; kept separate so other changes can add theirs later. */
export type StatusChangeSource = DeliverySource;

export function isSystemSource(source: string | null | undefined): boolean {
  return source === 'tracking' || source === 'auto_timeout';
}
