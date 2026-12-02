/**
 * Can the customer pay again for an order whose payment failed/expired?
 *
 * The cart is emptied as soon as an order is created (no duplicate orders),
 * so "check out again" is no longer how a failed/expired payment gets retried.
 * Instead the customer re-opens payment for the SAME order (same items and
 * price) from "Pesanan Saya". Only orders the payment system cancelled
 * qualify - never one an admin or the customer cancelled on purpose.
 */
export const RETRY_WINDOW_DAYS = 7;

export function canRetryPayment(
  order: {
    status: string;
    idempotencyKey: string | null;
    createdAt: Date;
    payments: { status: string; provider: string }[];
  },
  cancellations: { changedBy: string | null }[],
  now = new Date()
): boolean {
  const payment = order.payments[0];
  if (!payment || !order.idempotencyKey) return false;
  if (order.status !== 'cancelled') return false;
  if (payment.status !== 'failed' && payment.status !== 'expired') return false;
  // Someone (admin/customer) cancelled it by hand at some point -> final.
  if (cancellations.some((c) => c.changedBy !== null)) return false;
  const ageMs = now.getTime() - order.createdAt.getTime();
  return ageMs <= RETRY_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}
