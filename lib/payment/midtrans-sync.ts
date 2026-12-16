/**
 * Midtrans payment sync - the single place that turns "what Midtrans says"
 * into our payment/order state.
 *
 * Used by every entry point so they all behave identically:
 * - the Midtrans notification webhook (after signature check)
 * - the admin "Cek" button
 * - customer/admin order reads while a payment is still pending
 * - payments/create, before reusing a still-pending Snap token
 *
 * Note: the DB driver is neon-http, which has no interactive transactions.
 * The payment row update is conditional on its previous status, so when two
 * callers race only one wins and only the winner runs side effects (emails etc.).
 */
import { and, eq, inArray } from 'drizzle-orm';
import { db, orders, payments, orderStatusHistory, checkoutSessions } from '@/lib/db';
import type { PaymentStatus, OrderStatus } from '@/lib/db/schema';
import { sendOrderEmail } from '@/lib/email';
import { notifyAdminsOfPaidOrder } from '@/lib/email/admin-order';
import { getMidtransProvider, type MidtransTransactionStatus } from './midtrans';
import {
  currentMidtransOrderId,
  decideSync,
  isAllowedPaymentTransition,
  nextOrderStatus,
  paymentDeadline,
  type MidtransPaymentMetadata,
} from './midtrans-outcome';

export type SyncSource = 'notification' | 'admin' | 'customer' | 'checkout';

export interface SyncResult {
  changed: boolean;
  paymentStatus: PaymentStatus | null;
  orderStatus: OrderStatus | null;
  /** Raw Midtrans transaction_status, or null if Midtrans has no transaction. */
  midtransStatus: string | null;
  note?: string;
}

const SOURCE_LABEL: Record<SyncSource, string> = {
  notification: 'notifikasi Midtrans',
  admin: 'cek manual admin',
  customer: 'cek otomatis',
  checkout: 'cek saat checkout',
};

const MIDTRANS_TIMEOUT_MS = 8000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Midtrans request timed out after ${ms}ms`)), ms);
    promise.then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); }
    );
  });
}

/**
 * Ask Midtrans about an order's payment and apply the result.
 *
 * @param opts.midtransOrderId  Query this Midtrans order_id instead of the current
 *                              attempt's (used by the webhook, which knows exactly
 *                              which attempt the notification is about).
 * @param opts.changedBy        User id to record in the order history (admin).
 */
export async function syncMidtransPayment(
  orderId: string,
  opts: { source: SyncSource; midtransOrderId?: string; changedBy?: string | null }
): Promise<SyncResult> {
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: { payments: true, customer: true, items: true },
  });
  const payment = order?.payments[0];

  if (!order || !payment) {
    return { changed: false, paymentStatus: null, orderStatus: order?.status ?? null, midtransStatus: null, note: 'order/payment not found' };
  }
  if (payment.provider !== 'midtrans') {
    return { changed: false, paymentStatus: payment.status, orderStatus: order.status, midtransStatus: null, note: 'not a Midtrans payment' };
  }

  const metadata = (payment.metadata ?? {}) as MidtransPaymentMetadata;
  const currentId = currentMidtransOrderId(order.id, metadata);
  const queryId = opts.midtransOrderId ?? currentId;

  const provider = getMidtransProvider();
  const status = await withTimeout(provider.getTransactionStatus(queryId), MIDTRANS_TIMEOUT_MS);
  const mapped = status ? provider.mapTransactionStatus(status.transactionStatus, status.fraudStatus) : null;

  const decision = decideSync({
    mapped,
    isCurrent: queryId === currentId,
    grossAmount: status?.grossAmount,
    amountCents: payment.amountCents,
    deadline: paymentDeadline(payment),
    now: new Date(),
  });

  const unchanged: SyncResult = {
    changed: false,
    paymentStatus: payment.status,
    orderStatus: order.status,
    midtransStatus: status?.transactionStatus ?? null,
  };

  if (decision.kind === 'ignore') {
    if (decision.reason.startsWith('amount mismatch')) {
      console.error(`[midtrans-sync] ${order.orderNumber}: ${decision.reason}`);
    }
    // Still pending: keep VA number / deadline fresh for the customer page.
    if (status && payment.status === 'pending' && queryId === currentId) {
      await refreshPendingDetails(payment, metadata, status);
    }
    return { ...unchanged, note: decision.reason };
  }

  const target = decision.status;
  if (target === payment.status) {
    if (status && target === 'pending') await refreshPendingDetails(payment, metadata, status);
    return unchanged;
  }
  if (!isAllowedPaymentTransition(payment.status, target)) {
    return { ...unchanged, note: `ignored transition ${payment.status} -> ${target}` };
  }

  // Conditional update = our lock. If another caller already moved this
  // payment, we get no row back and stop here.
  const updated = await db
    .update(payments)
    .set({
      status: target,
      paymentMethod: status?.paymentType ?? payment.paymentMethod,
      paidAt: target === 'paid' ? (status?.settlementTime ?? status?.transactionTime ?? new Date()) : payment.paidAt,
      providerTransactionId: status?.transactionId ?? payment.providerTransactionId,
      metadata: status ? mergeDetails(metadata, status) : metadata,
      updatedAt: new Date(),
    })
    .where(and(eq(payments.id, payment.id), eq(payments.status, payment.status)))
    .returning({ id: payments.id });

  if (updated.length === 0) {
    const fresh = await db.query.payments.findFirst({ where: eq(payments.id, payment.id) });
    const freshOrder = await db.query.orders.findFirst({ where: eq(orders.id, order.id), columns: { status: true } });
    return { ...unchanged, paymentStatus: fresh?.status ?? null, orderStatus: freshOrder?.status ?? null, note: 'already updated by another request' };
  }

  // Order status + audit entry.
  let newOrderStatus: OrderStatus = order.status;
  const orderTarget = nextOrderStatus(order.status, target);
  if (orderTarget) {
    const midtransLabel = status ? `status Midtrans: ${status.transactionStatus}` : 'batas waktu pembayaran terlewati';
    const orderUpdated = await db
      .update(orders)
      .set({ status: orderTarget, updatedAt: new Date() })
      .where(and(eq(orders.id, order.id), eq(orders.status, order.status)))
      .returning({ id: orders.id });

    if (orderUpdated.length > 0) {
      newOrderStatus = orderTarget;
      await db.insert(orderStatusHistory).values({
        orderId: order.id,
        status: orderTarget,
        note: `Pembayaran ${target} (${midtransLabel}, via ${SOURCE_LABEL[opts.source]})`,
        changedBy: opts.changedBy ?? null,
      });
    }
  }

  await runSideEffects(order, target);

  return {
    changed: true,
    paymentStatus: target,
    orderStatus: newOrderStatus,
    midtransStatus: status?.transactionStatus ?? null,
  };
}

/**
 * Sync every still-pending Midtrans payment among the given orders.
 * Never throws - a Midtrans hiccup must not break the page that called it.
 * Returns true if anything changed (caller should re-read).
 */
export async function refreshPendingMidtransOrders(
  list: { id: string; payments?: { status: string; provider: string }[] }[],
  source: SyncSource,
  max = 10
): Promise<boolean> {
  const pending = list
    .filter((o) => o.payments?.some((p) => p.provider === 'midtrans' && p.status === 'pending'))
    .slice(0, max);
  if (pending.length === 0) return false;

  const results = await Promise.allSettled(pending.map((o) => syncMidtransPayment(o.id, { source })));
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error(`[midtrans-sync] refresh failed for ${pending[i]?.id}:`, r.reason);
  });
  return results.some((r) => r.status === 'fulfilled' && r.value.changed);
}

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------

/** Store what the customer needs to pay (VA number, bill key) and Midtrans' deadline. */
function mergeDetails(metadata: MidtransPaymentMetadata, status: MidtransTransactionStatus): MidtransPaymentMetadata {
  const next: MidtransPaymentMetadata = { ...metadata, midtransStatus: status.transactionStatus };
  if (status.vaNumbers) next.va_numbers = status.vaNumbers;
  if (status.permataVaNumber) next.va_numbers = [{ bank: 'permata', va_number: status.permataVaNumber }];
  if (status.billKey) next.bill_key = status.billKey;
  if (status.billerCode) next.biller_code = status.billerCode;
  return next;
}

async function refreshPendingDetails(
  payment: { id: string; expiredAt: Date | null },
  metadata: MidtransPaymentMetadata,
  status: MidtransTransactionStatus
) {
  const paymentId = payment.id;
  const next = mergeDetails(metadata, status);
  const expiryChanged =
    status.expiryTime !== null && status.expiryTime.getTime() !== payment.expiredAt?.getTime();
  if (!expiryChanged && JSON.stringify(next) === JSON.stringify(metadata)) return;
  await db
    .update(payments)
    .set({
      metadata: next,
      paymentMethod: status.paymentType,
      ...(status.expiryTime ? { expiredAt: status.expiryTime } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(payments.id, paymentId), eq(payments.status, 'pending')));
}

type OrderForEffects = {
  id: string;
  orderNumber: string;
  idempotencyKey: string | null;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
  shippingFirstName: string;
  shippingLastName: string;
  customer: { email: string } | null;
  items: { name: string; quantity: number; priceCents: number }[];
};

async function runSideEffects(order: OrderForEffects, paymentStatus: PaymentStatus) {
  // The order's idempotency key is the checkout session it came from.
  const session = order.idempotencyKey
    ? await db.query.checkoutSessions.findFirst({ where: eq(checkoutSessions.id, order.idempotencyKey) })
    : null;

  if (paymentStatus === 'paid') {
    if (session) {
      await db
        .update(checkoutSessions)
        .set({ status: 'completed', updatedAt: new Date() })
        .where(eq(checkoutSessions.id, session.id));
      // Cart was already emptied when the order was created - don't touch it
      // here: by now it may hold the customer's next shopping.
    }

    const email = session?.email ?? order.customer?.email;
    if (email) {
      try {
        await sendOrderEmail(email, {
          orderNumber: order.orderNumber,
          customerName: session?.fullName ?? `${order.shippingFirstName} ${order.shippingLastName}`.trim(),
          items: order.items.map((i) => ({ name: i.name, quantity: i.quantity, priceCents: i.priceCents })),
          subtotalCents: order.subtotalCents,
          shippingCents: order.shippingCents,
          totalCents: order.totalCents,
          currency: order.currency as 'IDR' | 'USD',
          status: 'processing',
        });
      } catch (error) {
        console.error(`[midtrans-sync] confirmation email failed for ${order.orderNumber}:`, error);
      }
    }
    await notifyAdminsOfPaidOrder(order.id);
    return;
  }

  if (paymentStatus === 'failed' || paymentStatus === 'expired' || paymentStatus === 'cancelled') {
    // Let the customer retry from checkout - but never reopen a completed session.
    if (session) {
      await db
        .update(checkoutSessions)
        .set({ status: 'pending', updatedAt: new Date() })
        .where(and(eq(checkoutSessions.id, session.id), inArray(checkoutSessions.status, ['payment_pending', 'pending'])));
    }
  }
}
