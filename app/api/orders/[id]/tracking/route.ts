import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import { db, orders } from '@/lib/db';
import { assignShipment, getOrderTracking } from '@/lib/queries/order-tracking';
import { getCustomerIdByUserId } from '@/lib/queries/orders';
import { markOrderDelivered } from '@/lib/orders/mark-delivered';
import { domesticCourierCodes, getDomesticCourier } from '@/lib/shipping/couriers';

const updateTrackingSchema = z.object({
  trackingNumber: z.string().trim().min(1).max(100).regex(/^[^\p{Cc}]+$/u),
  courier: z.enum(domesticCourierCodes).optional(),
  expectedShipmentId: z.uuid().nullable().optional(),
});

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const isAdmin = session.role === 'admin' || session.role === 'super_admin';
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      columns: {
        id: true, customerId: true, status: true, shippingPhone: true,
        trackingNumber: true, trackingCourier: true, trackingShipmentId: true,
      },
    });
    if (!order || (!isAdmin && order.customerId !== await getCustomerIdByUserId(session.userId))) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const tracking = order.trackingNumber ? await getOrderTracking(order, order.trackingNumber) : null;
    // The courier already reports the parcel as delivered: close the order too.
    if (order.status === 'shipped' && tracking?.state === 'tracked' && tracking.snapshot?.status === 'delivered') {
      await markOrderDelivered(order.id, 'tracking', 'Otomatis: kurir melaporkan paket sudah diterima').catch((error) => {
        console.error('Failed to auto-complete delivered order:', error);
      });
    }
    return NextResponse.json({ tracking }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Error loading order tracking:', error);
    return NextResponse.json({ error: 'Failed to load order tracking' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (session.role !== 'admin' && session.role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = updateTrackingSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return NextResponse.json({ error: 'Nomor resi atau kurir tidak valid' }, { status: 400 });

    const { id } = await params;
    const order = await db.query.orders.findFirst({ where: eq(orders.id, id) });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    if (order.status === 'pending_payment' || order.status === 'cancelled' || order.status === 'refunded') {
      return NextResponse.json({ error: 'Nomor resi tidak bisa diubah untuk pesanan dengan status ini' }, { status: 409 });
    }

    const { trackingNumber, expectedShipmentId } = body.data;
    const domestic = !order.shippingCountryCode || order.shippingCountryCode === 'ID';
    const courier = domestic ? body.data.courier ?? getDomesticCourier(order.trackingCourier) : 'manual';
    if (!courier) return NextResponse.json({ error: 'Pilih kurir yang digunakan untuk pengiriman' }, { status: 400 });
    if (order.trackingShipmentId && courier === order.trackingCourier && trackingNumber === order.trackingNumber) {
      return NextResponse.json({ order, message: 'Nomor resi berhasil diperbarui' });
    }

    const conflict = { error: 'Pengiriman sudah diperbarui. Periksa data terbaru sebelum menyimpan lagi.' };
    if (expectedShipmentId !== undefined && expectedShipmentId !== order.trackingShipmentId) {
      return NextResponse.json(conflict, { status: 409 });
    }
    if (!(await assignShipment(order, courier, trackingNumber, session.userId))) {
      return NextResponse.json(conflict, { status: 409 });
    }

    const updatedOrder = await db.query.orders.findFirst({ where: eq(orders.id, id) });
    return NextResponse.json({ order: updatedOrder, message: 'Nomor resi berhasil diperbarui' });
  } catch (error) {
    console.error('Error updating order tracking:', error);
    return NextResponse.json({ error: 'Gagal memperbarui pengiriman' }, { status: 500 });
  }
}
