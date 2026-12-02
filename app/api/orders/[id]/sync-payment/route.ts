import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { syncMidtransPayment } from '@/lib/payment/midtrans-sync';

/**
 * POST /api/orders/[id]/sync-payment
 * Admin "Cek" button: ask Midtrans for this order's payment status now.
 * Same code path as the webhook, so emails/cart/history behave identically.
 */
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'admin' && session.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
  }

  const { id: orderId } = await params;

  try {
    const result = await syncMidtransPayment(orderId, { source: 'admin', changedBy: session.userId });

    if (result.paymentStatus === null) {
      return NextResponse.json({ error: 'Order atau data pembayaran tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({
      ...result,
      message: result.changed
        ? 'Status berhasil disinkronisasi'
        : result.midtransStatus === null
          ? 'Customer belum memilih metode pembayaran di Midtrans'
          : 'Status sudah sinkron dengan Midtrans',
    });
  } catch (error) {
    console.error('Error syncing payment status:', error);
    return NextResponse.json(
      { error: 'Gagal mengecek status pembayaran dari Midtrans' },
      { status: 502 }
    );
  }
}
