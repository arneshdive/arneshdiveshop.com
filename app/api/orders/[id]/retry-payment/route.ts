import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { getSession } from '@/lib/auth/session';
import { db, orders, orderStatusHistory } from '@/lib/db';
import { getCustomerIdByUserId } from '@/lib/queries/profile';
import { canRetryPayment } from '@/lib/payment/retry-eligibility';
import { POST as createPayment } from '@/app/api/payments/create/route';

/**
 * POST /api/orders/[id]/retry-payment
 * "Bayar Lagi" for an order whose payment failed/expired. Hands off to the
 * existing retry path of /api/payments/create (keyed by the order's checkout
 * session), which opens a new transaction for the same order and re-opens it.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: { payments: true },
  });
  const customerId = await getCustomerIdByUserId(session.userId);
  if (!order || !customerId || order.customerId !== customerId) {
    return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });
  }

  const cancellations = await db
    .select({ changedBy: orderStatusHistory.changedBy })
    .from(orderStatusHistory)
    .where(and(eq(orderStatusHistory.orderId, order.id), eq(orderStatusHistory.status, 'cancelled')));

  if (!canRetryPayment(order, cancellations)) {
    return NextResponse.json(
      { error: 'Pesanan ini tidak bisa dibayar lagi. Silakan buat pesanan baru.' },
      { status: 400 }
    );
  }

  const forwarded = new NextRequest(new URL('/api/payments/create', request.url), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      checkoutSessionId: order.idempotencyKey,
      provider: order.payments[0]!.provider,
    }),
  });
  return createPayment(forwarded);
}
