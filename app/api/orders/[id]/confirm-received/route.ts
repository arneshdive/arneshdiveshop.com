import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/auth/session';
import { db, orders } from '@/lib/db';
import { getCustomerIdByUserId } from '@/lib/queries/orders';
import { markOrderDelivered } from '@/lib/orders/mark-delivered';

// POST /api/orders/[id]/confirm-received - the buyer says the parcel arrived.
export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      columns: { id: true, customerId: true, status: true },
    });
    // Same answer for "not yours" and "doesn't exist".
    if (!order || order.customerId !== await getCustomerIdByUserId(session.userId)) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (order.status === 'delivered') return NextResponse.json({ status: 'delivered' });
    if (order.status !== 'shipped') {
      return NextResponse.json({ error: 'Pesanan ini belum dikirim' }, { status: 409 });
    }

    const done = await markOrderDelivered(order.id, 'customer', 'Pelanggan mengonfirmasi pesanan diterima', session.userId);
    if (!done) {
      // Lost a race (admin, courier sync or cron got there first); report what it is now.
      const latest = await db.query.orders.findFirst({ where: eq(orders.id, id), columns: { status: true } });
      if (latest?.status === 'delivered') return NextResponse.json({ status: 'delivered' });
      return NextResponse.json({ error: 'Status pesanan sudah berubah' }, { status: 409 });
    }
    return NextResponse.json({ status: 'delivered' });
  } catch (error) {
    console.error('Error confirming order received:', error);
    return NextResponse.json({ error: 'Failed to confirm order' }, { status: 500 });
  }
}
