import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getOrderById, getOrderByNumber, getCustomerIdByUserId } from '@/lib/queries/orders';
import { getPublicShopSettings } from '@/lib/queries/settings';
import { refreshPendingMidtransOrders } from '@/lib/payment/midtrans-sync';

// ============================================================================
// GET /api/orders/[id] - Get order details
// ============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    
    // Try to find order by ID or order number
    let order = await getOrderById(id);
    
    if (!order) {
      order = await getOrderByNumber(id);
    }
    
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const isAdmin = session?.role === 'admin' || session?.role === 'super_admin';
    let authorized = isAdmin;

    // Logged-in customer can view their own orders
    if (!authorized && session?.userId) {
      const customerId = await getCustomerIdByUserId(session.userId);
      authorized = customerId === order.customerId;
    }

    // Guest checkout - allow access if they have the order number and matching email
    if (!authorized) {
      const email = new URL(request.url).searchParams.get('email');
      authorized = !!email && email.toLowerCase() === order.customer.email.toLowerCase();
    }

    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // While the payment is still pending, ask Midtrans directly instead of
    // relying only on the webhook having arrived.
    if (await refreshPendingMidtransOrders([order], isAdmin ? 'admin' : 'customer')) {
      order = (await getOrderById(order.id)) ?? order;
    }

    const shopSettings = await getPublicShopSettings();
    return NextResponse.json({ order, shopSettings });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}
