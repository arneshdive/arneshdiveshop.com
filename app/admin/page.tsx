'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useQuery } from '@tanstack/react-query';
import { formatCurrency } from '@/lib/utils/format';
import type { Period } from '@/lib/admin/periods';
import type { SalesPoint } from '@/lib/queries/admin-dashboard';
import {
  Card,
  EmptyNote,
  ErrorCard,
  MetricAreaChart,
  PageHeader,
  Skeleton,
  compactRupiah,
  numberFmt,
} from '@/components/admin/dashboard/ui';

type DashboardResponse = {
  totals: {
    revenueIdrCents: number;
    revenueUsdCents: number;
    paidOrders: number;
    aovIdrCents: number;
    trend: { revenue: number | null; orders: number | null; aov: number | null };
  };
  series: SalesPoint[];
  actions: { unshipped: number; pendingPayment: number; expiringSoon: number; staleShipped: number };
  recentOrders: {
    id: string;
    number: string;
    customer: string;
    status: string;
    currency: 'IDR' | 'USD';
    totalCents: number;
    createdAt: string;
  }[];
};

const orderStatusLabels: Record<string, string> = {
  pending_payment: 'Menunggu Pembayaran',
  processing: 'Diproses',
  shipped: 'Dikirim',
  delivered: 'Selesai',
  cancelled: 'Dibatalkan',
  refunded: 'Dikembalikan',
};

const orderStatusColors: Record<string, string> = {
  pending_payment: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  refunded: 'bg-neutral-100 text-neutral-700',
};

const relativeTime = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });
function timeAgo(iso: string) {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (minutes > -60) return relativeTime.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relativeTime.format(hours, 'hour');
  return relativeTime.format(Math.round(hours / 24), 'day');
}

async function fetchDashboard(period: Period): Promise<DashboardResponse> {
  const res = await fetch(`/api/admin/dashboard?period=${period}`);
  if (!res.ok) throw new Error('Gagal memuat dashboard');
  return res.json();
}

export default function AdminDashboard() {
  const [period, setPeriod] = useState<Period>('7d');
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-dashboard', period],
    queryFn: () => fetchDashboard(period),
    placeholderData: (prev) => prev,
  });

  const actionItems = data
    ? [
        {
          label: 'Belum dikirim',
          hint: 'Sudah dibayar, belum ada nomor resi',
          count: data.actions.unshipped,
          href: '/admin/orders?status=processing',
          dot: 'bg-blue-500',
        },
        {
          label: 'Menunggu pembayaran',
          hint: data.actions.expiringSoon
            ? `${data.actions.expiringSoon} kedaluwarsa dalam 2 jam`
            : 'Pelanggan belum membayar',
          count: data.actions.pendingPayment,
          href: '/admin/orders?status=pending_payment',
          dot: 'bg-amber-500',
        },
        {
          label: 'Dikirim lebih dari 7 hari',
          hint: 'Cek apakah sudah diterima',
          count: data.actions.staleShipped,
          href: '/admin/orders?status=shipped',
          dot: 'bg-purple-500',
        },
      ]
    : [];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Ringkasan penjualan toko Anda"
        period={period}
        onPeriodChange={setPeriod}
      />

      {isError && !data ? (
        <ErrorCard message="Gagal memuat dashboard." onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="space-y-6">
          <Skeleton className="h-[420px]" />
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-80" />
            <Skeleton className="h-80 lg:col-span-2" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <MetricAreaChart
            key={period}
            data={data.series}
            metrics={[
              {
                key: 'revenue',
                prevKey: 'revenuePrev',
                label: 'Pendapatan',
                value: compactRupiah(data.totals.revenueIdrCents),
                sub: data.totals.revenueUsdCents
                  ? `+ ${formatCurrency(data.totals.revenueUsdCents, 'USD')}`
                  : undefined,
                trend: data.totals.trend.revenue,
                format: compactRupiah,
              },
              {
                key: 'orders',
                prevKey: 'ordersPrev',
                label: 'Pesanan Dibayar',
                value: numberFmt.format(data.totals.paidOrders),
                trend: data.totals.trend.orders,
                format: (n) => numberFmt.format(n),
              },
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Perlu Tindakan" description="Pesanan yang menunggu Anda">
              <ul className="px-3 pb-3">
                {actionItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-neutral-50 transition-colors"
                    >
                      <span className={`w-2 h-2 rounded-full ${item.count ? item.dot : 'bg-neutral-200'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900">{item.label}</p>
                        <p className="text-xs text-neutral-500 truncate">{item.hint}</p>
                      </div>
                      <span
                        className={`text-lg font-semibold tabular-nums ${item.count ? 'text-neutral-900' : 'text-neutral-300'}`}
                      >
                        {item.count}
                      </span>
                      <Icon
                        icon="solar:alt-arrow-right-linear"
                        className="w-4 h-4 text-neutral-300 group-hover:text-neutral-600 transition-colors"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mx-6 mb-6 mt-1 rounded-xl bg-neutral-50 px-4 py-3">
                <p className="text-xs text-neutral-500">Rata-rata per pesanan (IDR)</p>
                <p className="text-lg font-semibold tracking-tight text-neutral-900 tabular-nums">
                  {data.totals.aovIdrCents ? compactRupiah(data.totals.aovIdrCents) : '—'}
                </p>
              </div>
            </Card>

            <Card
              title="Pesanan Terbaru"
              action={{ label: 'Lihat semua', href: '/admin/orders' }}
              className="lg:col-span-2"
            >
              {data.recentOrders.length === 0 ? (
                <EmptyNote>Belum ada pesanan.</EmptyNote>
              ) : (
                <ul className="divide-y divide-neutral-100">
                  {data.recentOrders.map((o) => (
                    <li key={o.id} className="flex items-center gap-4 px-6 py-3.5">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">{o.customer}</p>
                        <p className="text-xs text-neutral-400 truncate">
                          {o.number} · {timeAgo(o.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`hidden sm:inline text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${orderStatusColors[o.status] ?? ''}`}
                      >
                        {orderStatusLabels[o.status] ?? o.status}
                      </span>
                      <span className="w-28 text-right text-sm font-medium tabular-nums text-neutral-900">
                        {formatCurrency(o.totalCents, o.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
