import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { getPeriodRange, parsePeriod, pctChange } from '@/lib/admin/periods';
import { getActionItems, getRecentOrders, getSalesOverview } from '@/lib/queries/admin-dashboard';

/** GET /api/admin/dashboard?period=today|7d|30d — sales summary for the admin home page. */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.error;

  try {
    const period = parsePeriod(request.nextUrl.searchParams.get('period'));
    const range = getPeriodRange(period);

    const [sales, actions, recentOrders] = await Promise.all([
      getSalesOverview(range),
      getActionItems(),
      getRecentOrders(5),
    ]);

    const { current: c, previous: p } = sales;
    const aov = c.paidOrdersIdr ? c.revenueIdrCents / c.paidOrdersIdr : 0;
    const aovPrev = p.paidOrdersIdr ? p.revenueIdrCents / p.paidOrdersIdr : 0;

    return NextResponse.json({
      period,
      totals: {
        revenueIdrCents: c.revenueIdrCents,
        revenueUsdCents: c.revenueUsdCents,
        paidOrders: c.paidOrders,
        aovIdrCents: Math.round(aov),
        trend: {
          revenue: pctChange(c.revenueIdrCents, p.revenueIdrCents),
          orders: pctChange(c.paidOrders, p.paidOrders),
          aov: pctChange(aov, aovPrev),
        },
      },
      series: sales.series,
      actions,
      recentOrders,
    });
  } catch (error) {
    console.error('Error building admin dashboard:', error);
    return NextResponse.json({ error: 'Gagal memuat dashboard' }, { status: 500 });
  }
}
