import { NextResponse } from 'next/server';
import { db, users, orders } from '@/lib/db';
import { eq, desc, count } from 'drizzle-orm';
import { getSession } from '@/lib/auth/session';

// GET /api/users/[id] - Get user detail with customer profile
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Admin only: this returns customers' personal data. The proxy only
    // guards /api/admin/*, so the check has to live here.
    const session = await getSession();
    if (!session || (session.role !== 'admin' && session.role !== 'super_admin')) {
      return NextResponse.json({ error: 'Tidak diizinkan' }, { status: 403 });
    }

    const { id } = await params;

    const user = await db.query.users.findFirst({
      where: eq(users.id, id),
      with: {
        customer: {
          with: {
            addresses: true,
            orders: {
              limit: 10,
              orderBy: [desc(orders.createdAt)],
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Pengguna tidak ditemukan' },
        { status: 404 }
      );
    }

    // `orders` above is only the 10 most recent, so the total is counted
    // separately for the "Total Pesanan" stat.
    let orderCount = 0;
    if (user.customer) {
      const [row] = await db
        .select({ value: count() })
        .from(orders)
        .where(eq(orders.customerId, user.customer.id));
      orderCount = row?.value ?? 0;
    }

    return NextResponse.json({
      user: user.customer ? { ...user, customer: { ...user.customer, orderCount } } : user,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}
