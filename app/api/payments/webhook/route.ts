import { NextRequest, NextResponse } from 'next/server';
import { getMidtransProvider, parseMidtransNotification } from '@/lib/payment/midtrans';
import { orderIdFromMidtransOrderId } from '@/lib/payment/midtrans-outcome';
import { syncMidtransPayment } from '@/lib/payment/midtrans-sync';

/**
 * POST /api/payments/webhook
 * Midtrans HTTP notification handler.
 *
 * 1. Parse Midtrans' snake_case body and verify its signature.
 * 2. Don't trust the body's status - ask Midtrans' status API (Midtrans'
 *    own recommendation) via the shared sync, which also sends the
 *    confirmation email, clears the cart, and records order history.
 *
 * Midtrans retries any non-2xx response, so: bad/forged notifications get a
 * 200 (nothing to retry), but a failure on our side gets a 500 so the
 * notification is redelivered instead of silently lost.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: 'ignored', reason: 'invalid json' });
  }

  const payload = parseMidtransNotification(body);
  if (!payload) {
    console.error('[midtrans-webhook] notification missing required fields');
    return NextResponse.json({ status: 'ignored' });
  }

  const provider = getMidtransProvider();
  if (!provider.verifyWebhookSignature(payload)) {
    console.error('[midtrans-webhook] invalid signature for', payload.orderId);
    return NextResponse.json({ status: 'ignored' });
  }

  try {
    const result = await syncMidtransPayment(orderIdFromMidtransOrderId(payload.orderId), {
      source: 'notification',
      midtransOrderId: payload.orderId,
    });

    console.log('[midtrans-webhook] processed', {
      midtransOrderId: payload.orderId,
      notified: payload.transactionStatus,
      ...result,
    });

    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('[midtrans-webhook] sync failed for', payload.orderId, error);
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}

/**
 * GET /api/payments/webhook
 * Health check endpoint for webhook URL verification
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Midtrans webhook endpoint is active',
  });
}
