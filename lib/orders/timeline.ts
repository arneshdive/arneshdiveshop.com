/**
 * The progress line of an order ("Status Pesanan"), shared by the admin and the
 * customer's order page so both read the same facts the same way. Pure: no
 * labels here (each surface words the steps itself, the storefront in five
 * languages) and no I/O.
 *
 * A normal order walks five steps. When it stops early (payment expired or
 * failed, the order was cancelled or refunded) the steps that will never happen
 * are dropped and the stop is shown instead.
 */

import type { OrderStatus, PaymentStatus } from '@/lib/db/schema';

export type StepKey = 'created' | 'payment' | 'packing' | 'shipping' | 'delivered' | 'cancelled' | 'refunded';
export type StepState = 'done' | 'current' | 'upcoming' | 'failed';

/** Which wording a step's detail line takes; surfaces map (key, detail) to text. */
export type StepDetail =
  | 'date' // `date` holds the moment, when known
  | 'waitingPayment'
  | 'waitingConfirmation'
  | 'preparing'
  | 'waitingShipment'
  | 'inTransit'
  | 'tracking' // `trackingNumber` holds the resi
  | 'waitingArrival'
  | 'arrived'
  | 'paymentExpired'
  | 'paymentFailed'
  | 'paymentCancelled';

export interface TimelineStep {
  key: StepKey;
  state: StepState;
  detail: StepDetail;
  /** ISO string; only set when the order actually records the moment. */
  date?: string | null;
  trackingNumber?: string | null;
}

export interface TimelineOrder {
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  trackingNumber?: string | null;
}

export interface TimelinePayment {
  status: PaymentStatus;
  paidAt?: string | null;
}

const PAYMENT_FAILURE: Partial<Record<PaymentStatus, StepDetail>> = {
  expired: 'paymentExpired',
  failed: 'paymentFailed',
  cancelled: 'paymentCancelled',
};

export function buildOrderTimeline(order: TimelineOrder, payment: TimelinePayment | null | undefined): TimelineStep[] {
  const paid = payment?.status === 'paid' || payment?.status === 'refunded'
    || ['processing', 'shipped', 'delivered', 'refunded'].includes(order.status);

  // Refunded is the one status that doesn't say how far the order got (a
  // gateway refund can land before anything shipped), so go by what the order
  // recorded. shippedAt/deliveredAt are stamped by the status route; orders
  // refunded before that existed have neither, and the only manual path to
  // "refunded" was from "delivered", so a resi on such an order means it got there.
  const refunded = order.status === 'refunded';
  const legacyShipped = refunded && !order.shippedAt && !order.deliveredAt && Boolean(order.trackingNumber);
  const shipped = Boolean(order.shippedAt) || order.status === 'shipped' || order.status === 'delivered'
    || (refunded && (Boolean(order.deliveredAt) || legacyShipped));
  const delivered = order.status === 'delivered' || (refunded && (Boolean(order.deliveredAt) || legacyShipped));

  // Index of the furthest step the order reached.
  const reached = delivered ? 4 : shipped ? 3 : paid ? 2 : 0;

  const created: TimelineStep = { key: 'created', state: 'done', detail: 'date', date: order.createdAt };
  const paymentStep: TimelineStep = {
    key: 'payment', state: 'done',
    detail: paid ? 'date' : 'waitingPayment',
    date: paid ? (payment?.paidAt ?? null) : null,
  };
  const steps: TimelineStep[] = [
    created,
    paymentStep,
    { key: 'packing', state: 'done', detail: paid ? 'preparing' : 'waitingConfirmation' },
    {
      key: 'shipping', state: 'done',
      detail: shipped ? (order.trackingNumber ? 'tracking' : 'inTransit') : 'waitingShipment',
      trackingNumber: order.trackingNumber ?? null,
    },
    { key: 'delivered', state: 'done', detail: delivered ? 'arrived' : 'waitingArrival' },
  ];

  const failure = !paid && payment ? PAYMENT_FAILURE[payment.status] : undefined;
  if (failure) {
    return [created, { key: 'payment', state: 'failed', detail: failure }];
  }

  if (order.status === 'cancelled') {
    return [
      ...steps.slice(0, reached + 1),
      { key: 'cancelled', state: 'failed', detail: 'date', date: order.updatedAt ?? null },
    ];
  }

  if (refunded) {
    return [
      ...steps.slice(0, reached + 1),
      { key: 'refunded', state: 'done', detail: 'date', date: order.updatedAt ?? null },
    ];
  }

  return steps.map((step, index) => ({
    ...step,
    state: index <= reached ? 'done' : index === reached + 1 ? 'current' : 'upcoming',
  }));
}
