import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { getPeriodRange, parsePeriod } from '@/lib/admin/periods';
import { getSalesOverview, getTopProducts } from '@/lib/queries/admin-dashboard';
import { getTrafficOverview, isPostHogConfigured } from '@/lib/analytics/posthog';

/**
 * GET /api/admin/analytics?period=today|7d|30d
 * Visitor analytics from PostHog, plus sales figures from the DB for conversion
 * and best sellers. Missing config or a PostHog outage degrades to
 * `traffic: null` with a reason, so the sales parts still render.
 */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.error;

  const period = parsePeriod(request.nextUrl.searchParams.get('period'));
  const range = getPeriodRange(period);

  try {
    const trafficPromise = isPostHogConfigured()
      ? getTrafficOverview(range).then(
          (data) => ({ data, status: 'ok' as const }),
          (err: unknown) => {
            console.error('PostHog query error:', err);
            return { data: null, status: 'error' as const };
          },
        )
      : Promise.resolve({ data: null, status: 'not_configured' as const });

    const [traffic, sales, topProducts] = await Promise.all([
      trafficPromise,
      getSalesOverview(range),
      getTopProducts(range, 5),
    ]);

    return NextResponse.json({
      period,
      trafficStatus: traffic.status,
      traffic: traffic.data,
      sales: {
        paidOrders: sales.current.paidOrders,
        paidOrdersPrev: sales.previous.paidOrders,
        series: sales.series.map((s) => ({ orders: s.orders, ordersPrev: s.ordersPrev })),
      },
      topProducts,
    });
  } catch (error) {
    console.error('Error building admin analytics:', error);
    return NextResponse.json({ error: 'Gagal memuat analitik' }, { status: 500 });
  }
}
