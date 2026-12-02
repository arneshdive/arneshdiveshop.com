/**
 * Pure decision logic for Midtrans payment syncing - no DB, no network.
 * Kept separate from midtrans-sync.ts so it can be unit-tested directly.
 */
import type { PaymentStatus, OrderStatus } from '@/lib/db/schema';
import type { PaymentStatusType } from './types';
import { MIDTRANS_EXPIRY_HOURS } from './midtrans';

// ----------------------------------------------------------------------------
// Midtrans order_id <-> our order id
// ----------------------------------------------------------------------------

/**
 * Midtrans never accepts the same order_id twice, so every payment attempt
 * after the first gets a suffix: `<orderId>_r2`, `<orderId>_r3`, ...
 * The first attempt keeps the bare order id (what all existing orders used).
 * Our order ids are UUIDs, which never contain an underscore.
 */
export function midtransOrderIdFor(orderId: string, attempt: number): string {
  return attempt <= 1 ? orderId : `${orderId}_r${attempt}`;
}

export function orderIdFromMidtransOrderId(midtransOrderId: string): string {
  const idx = midtransOrderId.indexOf('_r');
  return idx === -1 ? midtransOrderId : midtransOrderId.slice(0, idx);
}

export interface MidtransPaymentMetadata {
  snapToken?: string;
  redirectUrl?: string;
  midtransOrderId?: string;
  attempt?: number;
  [key: string]: unknown;
}

export function currentAttempt(metadata: MidtransPaymentMetadata | null | undefined): number {
  const n = Number(metadata?.attempt);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

export function currentMidtransOrderId(
  orderId: string,
  metadata: MidtransPaymentMetadata | null | undefined
): string {
  return typeof metadata?.midtransOrderId === 'string' && metadata.midtransOrderId
    ? metadata.midtransOrderId
    : orderId;
}

/** Payment deadline: stored expiredAt, else (older rows) attempt start + Snap expiry. */
export function paymentDeadline(payment: {
  expiredAt: Date | null;
  createdAt: Date;
}): Date {
  return (
    payment.expiredAt ??
    new Date(payment.createdAt.getTime() + MIDTRANS_EXPIRY_HOURS * 60 * 60 * 1000)
  );
}

// ----------------------------------------------------------------------------
// Outcome decision
// ----------------------------------------------------------------------------

/** Grace period after the deadline before we expire an order Midtrans never saw. */
export const DEADLINE_GRACE_MS = 10 * 60 * 1000;

export type SyncDecision =
  | { kind: 'apply'; status: PaymentStatus; reason: 'midtrans' | 'deadline' }
  | { kind: 'ignore'; reason: string };

/**
 * Decide what a Midtrans status lookup means for our payment record.
 *
 * @param mapped       Our status mapped from Midtrans, or null if Midtrans has no
 *                     transaction for the queried order_id (customer never chose
 *                     a payment method).
 * @param isCurrent    Whether the queried order_id is the payment's current attempt.
 * @param grossAmount  Midtrans' gross_amount (full rupiah, e.g. "150000.00").
 * @param amountCents  Our recorded amount (rupiah * 100).
 */
export function decideSync(input: {
  mapped: PaymentStatusType | null;
  isCurrent: boolean;
  grossAmount?: string;
  amountCents: number;
  deadline: Date;
  now: Date;
}): SyncDecision {
  const { mapped, isCurrent, grossAmount, amountCents, deadline, now } = input;

  if (mapped === null) {
    if (!isCurrent) return { kind: 'ignore', reason: 'no transaction for an old attempt' };
    if (now.getTime() > deadline.getTime() + DEADLINE_GRACE_MS) {
      return { kind: 'apply', status: 'expired', reason: 'deadline' };
    }
    return { kind: 'ignore', reason: 'not started yet, deadline not reached' };
  }

  // Outcomes of a superseded attempt only matter if money actually moved.
  if (!isCurrent && mapped !== 'paid') {
    return { kind: 'ignore', reason: `old attempt is ${mapped}` };
  }

  if (mapped === 'paid' && grossAmount !== undefined) {
    const paidRupiah = Math.round(Number(grossAmount));
    const expectedRupiah = Math.round(amountCents / 100);
    if (!Number.isFinite(paidRupiah) || paidRupiah !== expectedRupiah) {
      return {
        kind: 'ignore',
        reason: `amount mismatch: Midtrans ${grossAmount}, expected ${expectedRupiah}`,
      };
    }
  }

  return { kind: 'apply', status: mapped, reason: 'midtrans' };
}

/**
 * Which payment status changes are legitimate. Anything else (e.g. paid -> pending
 * from an out-of-order notification) is ignored.
 */
const ALLOWED_PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  pending: ['paid', 'failed', 'expired', 'cancelled'],
  // A late settlement can still land after we gave up on an attempt.
  failed: ['paid'],
  expired: ['paid'],
  cancelled: ['paid'],
  paid: ['refunded'],
  refunded: [],
};

export function isAllowedPaymentTransition(from: PaymentStatus, to: PaymentStatus): boolean {
  return ALLOWED_PAYMENT_TRANSITIONS[from].includes(to);
}

/**
 * Order statuses a payment outcome may move the order out of, and where to.
 * Returns null when the order should stay as it is.
 */
export function nextOrderStatus(
  current: OrderStatus,
  payment: PaymentStatus
): OrderStatus | null {
  switch (payment) {
    case 'paid':
      return current === 'pending_payment' || current === 'cancelled' ? 'processing' : null;
    case 'failed':
    case 'expired':
    case 'cancelled':
      return current === 'pending_payment' ? 'cancelled' : null;
    case 'refunded':
      return current === 'refunded' ? null : 'refunded';
    default:
      return null;
  }
}
