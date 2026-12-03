'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Icon } from '@iconify/react';
import { Bar, BarChart, Cell, LabelList, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { pctChange, type Period } from '@/lib/admin/periods';
import type { TrafficOverview } from '@/lib/analytics/posthog';
import {
  Card,
  EmptyNote,
  ErrorCard,
  MetricAreaChart,
  PageHeader,
  RankedList,
  Skeleton,
  compactRupiah,
  numberFmt,
} from '@/components/admin/dashboard/ui';

type AnalyticsResponse = {
  trafficStatus: 'ok' | 'error' | 'not_configured';
  traffic: TrafficOverview | null;
  sales: { paidOrders: number; paidOrdersPrev: number; series: { orders: number; ordersPrev: number }[] };
  topProducts: { productId: string; name: string; units: number; revenueIdr: number }[];
};

async function fetchAnalytics(period: Period): Promise<AnalyticsResponse> {
  const res = await fetch(`/api/admin/analytics?period=${period}`);
  if (!res.ok) throw new Error('Gagal memuat analitik');
  return res.json();
}

const countryNames = new Intl.DisplayNames(['id'], { type: 'region' });
function countryLabel(code: string) {
  if (!/^[A-Z]{2}$/i.test(code)) return { label: code || 'Tidak diketahui', flag: '🌐' };
  const upper = code.toUpperCase();
  const flag = String.fromCodePoint(...[...upper].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
  return { label: countryNames.of(upper) ?? upper, flag };
}

const deviceLabels: Record<string, string> = {
  mobile: 'Ponsel',
  desktop: 'Desktop',
  laptop: 'Laptop',
  tablet: 'Tablet',
};
const deviceColors = ['var(--color-neutral-900)', 'var(--color-neutral-500)', 'var(--color-neutral-300)', 'var(--color-neutral-200)'];

/** Hover card matching the dashboard charts' tooltip. */
function ChartTooltipCard({ title, color, value, note }: {
  title: string;
  color: string;
  value: string;
  note: string;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white/95 px-3 py-2.5 text-xs shadow-lg backdrop-blur">
      <p className="font-medium text-neutral-900 mb-1.5">{title}</p>
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
        <span className="text-neutral-500">{note}</span>
        <span className="ml-auto pl-4 font-medium tabular-nums text-neutral-900">{value}</span>
      </div>
    </div>
  );
}

const percentFmt = (part: number, whole: number) =>
  `${((part / whole) * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;

function FunnelChart({ steps }: { steps: { label: string; value: number }[] }) {
  const top = steps[0]?.value ?? 0;
  if (!top) return <EmptyNote>Belum ada pengunjung pada periode ini.</EmptyNote>;
  const data = steps.map((s) => ({
    ...s,
    pct: percentFmt(s.value, top),
  }));
  return (
    <div className="px-4 pb-4">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }} barCategoryGap={10}>
          <XAxis type="number" hide domain={[0, top]} />
          <YAxis
            type="category"
            dataKey="label"
            width={150}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 13, fill: 'var(--color-neutral-600)' }}
          />
          <Tooltip
            cursor={{ fill: 'var(--color-neutral-50)', radius: 8 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const step = payload[0]!.payload as (typeof data)[number];
              return (
                <ChartTooltipCard
                  title={step.label}
                  color="var(--color-neutral-900)"
                  note={`Pengunjung (${step.pct})`}
                  value={numberFmt.format(step.value)}
                />
              );
            }}
          />
          <Bar dataKey="value" radius={8} minPointSize={4} background={{ fill: 'var(--color-neutral-50)', radius: 8 }}>
            {data.map((_, i) => (
              <Cell key={i} fill="var(--color-neutral-900)" fillOpacity={1 - i * 0.2} />
            ))}
            <LabelList
              dataKey="pct"
              position="right"
              offset={10}
              style={{ fontSize: 12, fontWeight: 500, fill: 'var(--color-neutral-900)' }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function DeviceDonut({ devices }: { devices: { label: string; value: number }[] }) {
  const total = devices.reduce((a, d) => a + d.value, 0);
  if (!total) return <EmptyNote>Belum ada data.</EmptyNote>;
  const data = devices.slice(0, 4).map((d, i) => ({
    label: deviceLabels[d.label] ?? d.label,
    value: d.value,
    color: deviceColors[i]!,
  }));
  const topDevice = data[0]!;
  return (
    <div className="px-6 pb-6 flex items-center gap-6">
      <div className="relative w-36 h-36 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius={48}
              outerRadius={68}
              paddingAngle={3}
              cornerRadius={4}
              stroke="none"
            >
              {data.map((d) => (
                <Cell key={d.label} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              // Keep the card clear of the centre label.
              wrapperStyle={{ zIndex: 10 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0]!.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={d.label}
                    color={d.color}
                    note={`Pengunjung (${percentFmt(d.value, total)})`}
                    value={numberFmt.format(d.value)}
                  />
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* pointer-events-none: the overlay covers the ring and would swallow its hover. */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg font-semibold tabular-nums text-neutral-900">
            {Math.round((topDevice.value / total) * 100)}%
          </span>
          <span className="text-[11px] text-neutral-500 lowercase">{topDevice.label}</span>
        </div>
      </div>
      <ul className="flex-1 space-y-2.5">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2 text-sm">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: d.color }} />
            <span className="text-neutral-600">{d.label}</span>
            <span className="ml-auto tabular-nums font-medium text-neutral-900">{numberFmt.format(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrafficUnavailable({ status }: { status: 'error' | 'not_configured' }) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-neutral-300 px-6 py-10 text-center">
      <div className="mx-auto mb-3 w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center">
        <Icon icon="solar:chart-2-linear" className="w-5 h-5 text-neutral-500" />
      </div>
      {status === 'not_configured' ? (
        <>
          <p className="text-sm font-medium text-neutral-900">Hubungkan PostHog</p>
          <p className="text-sm text-neutral-500 mt-1 max-w-md mx-auto">
            Isi <code className="text-xs bg-neutral-100 px-1 py-0.5 rounded">POSTHOG_API_HOST</code>,{' '}
            <code className="text-xs bg-neutral-100 px-1 py-0.5 rounded">POSTHOG_PROJECT_ID</code>, dan{' '}
            <code className="text-xs bg-neutral-100 px-1 py-0.5 rounded">POSTHOG_PERSONAL_API_KEY</code> di
            environment variables.
          </p>
        </>
      ) : (
        <>
          <p className="text-sm font-medium text-neutral-900">Data PostHog tidak bisa dimuat</p>
          <p className="text-sm text-neutral-500 mt-1">Coba lagi beberapa saat lagi, atau periksa API key PostHog.</p>
        </>
      )}
    </div>
  );
}

const contactChannelLabels: Record<string, { label: string; icon: string }> = {
  whatsapp: { label: 'WhatsApp', icon: 'mdi:whatsapp' },
  instagram: { label: 'Instagram', icon: 'mdi:instagram' },
  email: { label: 'Email', icon: 'solar:letter-linear' },
  phone: { label: 'Telepon', icon: 'solar:phone-linear' },
  tiktok: { label: 'TikTok', icon: 'ic:baseline-tiktok' },
  facebook: { label: 'Facebook', icon: 'mdi:facebook' },
  shopee: { label: 'Shopee', icon: 'simple-icons:shopee' },
  tokopedia: { label: 'Tokopedia', icon: 'simple-icons:tokopedia' },
};
const MARKETPLACES = ['shopee', 'tokopedia'];
const contactLocationLabels: Record<string, string> = {
  product_page: 'Halaman produk',
  floating: 'Tombol mengambang (HP)',
  cart: 'Keranjang',
  checkout: 'Checkout',
  footer: 'Footer',
  contact_page: 'Halaman Kontak',
  about_page: 'Halaman Tentang Kami',
  home_instagram: 'Beranda (Instagram)',
  page: 'Halaman lain (FAQ, dll.)',
};

const checkoutFieldLabels: Record<string, string> = {
  phone: 'No. HP',
  firstName: 'Nama lengkap',
  lastName: 'Nama lengkap',
  email: 'Email',
  rajaongkirCityId: 'Kode pos / kelurahan',
  address1: 'Alamat',
  intlCity: 'Kota (luar negeri)',
  intlPostalCode: 'Kode pos (luar negeri)',
};

/** Where the checkout form loses people: per-device completion and the fields left empty. */
function CheckoutFormCard({ form }: { form: TrafficOverview['checkoutForm'] }) {
  return (
    <Card
      title="Hambatan Checkout"
      description="Berapa yang menyelesaikan form setelah membuka checkout, dan kolom yang masih kosong saat menekan Bayar."
    >
      {form.byDevice.length === 0 ? (
        <EmptyNote>Belum ada yang membuka checkout pada periode ini.</EmptyNote>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="px-6 pb-6">
            <div className="flex justify-between text-xs font-medium text-neutral-400 mb-2">
              <span>Perangkat</span>
              <span>Form lengkap / buka checkout</span>
            </div>
            <ul className="space-y-3">
              {form.byDevice.map((d) => {
                const pct = d.opened ? Math.round((d.completed / d.opened) * 100) : 0;
                return (
                  <li key={d.device}>
                    <div className="flex items-baseline justify-between text-sm mb-1">
                      <span className="text-neutral-700">{deviceLabels[d.device] ?? (d.device || 'Tidak diketahui')}</span>
                      <span className="tabular-nums text-neutral-500">
                        <span className="font-semibold text-neutral-900">{pct}%</span> · {numberFmt.format(d.completed)}/{numberFmt.format(d.opened)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                      <div className="h-full rounded-full bg-neutral-900" style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          {form.blockedFields.length ? (
            <RankedList
              items={form.blockedFields.map((f) => ({ label: checkoutFieldLabels[f.key] ?? f.key, value: f.value }))}
              columnLabel="Kolom yang masih kosong"
            />
          ) : (
            <EmptyNote>Belum ada yang tertahan di form.</EmptyNote>
          )}
        </div>
      )}
    </Card>
  );
}

/**
 * Clicks out to WhatsApp, social media and the Shopee/Tokopedia stores: the
 * interest the site creates beyond its own checkout.
 */
function ContactClicksCard({ contacts }: { contacts: TrafficOverview['contacts'] }) {
  const total = contacts.channels.reduce((a, c) => a + c.value, 0);
  const whatsapp = contacts.channels.find((c) => c.key === 'whatsapp')?.value ?? 0;
  const marketplace = contacts.channels.filter((c) => MARKETPLACES.includes(c.key)).reduce((a, c) => a + c.value, 0);
  return (
    <Card
      title="Kontak & Marketplace dari Website"
      description="Klik ke WhatsApp, media sosial, email, dan toko Shopee/Tokopedia. Chat WhatsApp dari website ini menyebut “arneshdiveshop.com” di kalimat pertama."
    >
      {total === 0 ? (
        <EmptyNote>Belum ada klik kontak atau marketplace pada periode ini.</EmptyNote>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-3xl font-semibold tracking-tight tabular-nums text-neutral-900">{numberFmt.format(whatsapp)}</p>
                <p className="text-sm text-neutral-500">klik WhatsApp</p>
              </div>
              <div>
                <p className="text-3xl font-semibold tracking-tight tabular-nums text-neutral-900">{numberFmt.format(marketplace)}</p>
                <p className="text-sm text-neutral-500">ke Shopee/Tokopedia</p>
              </div>
            </div>
            <p className="text-xs text-neutral-400 mb-3">Total {numberFmt.format(total)} klik keluar</p>
            <ul className="space-y-2">
              {contacts.channels.map((c) => {
                const meta = contactChannelLabels[c.key] ?? { label: c.key || 'Lainnya', icon: 'solar:link-linear' };
                return (
                  <li key={c.key} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-neutral-700">
                      <Icon icon={meta.icon} className="w-4 h-4 text-neutral-500" />
                      {meta.label}
                    </span>
                    <span className="tabular-nums font-medium text-neutral-900">{numberFmt.format(c.value)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <RankedList
            items={contacts.locations.map((l) => ({ label: contactLocationLabels[l.key] ?? l.key, value: l.value }))}
            columnLabel="Lokasi tombol"
            valueLabel="Klik"
          />
          {contacts.products.length ? (
            <RankedList
              items={contacts.products.map((p) => ({ label: p.key, value: p.value }))}
              columnLabel="Produk yang ditanyakan"
              valueLabel="Klik"
            />
          ) : (
            <EmptyNote>Belum ada pertanyaan dari halaman produk.</EmptyNote>
          )}
        </div>
      )}
    </Card>
  );
}

export default function AdminAnalytics() {
  const [period, setPeriod] = useState<Period>('7d');
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-analytics', period],
    queryFn: () => fetchAnalytics(period),
    placeholderData: (prev) => prev,
  });

  const u = data?.traffic;

  return (
    <div>
      <PageHeader
        title="Analitik"
        subtitle="Perilaku pengunjung toko"
        period={period}
        onPeriodChange={setPeriod}
      />

      {isError && !data ? (
        <ErrorCard message="Gagal memuat analitik." onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="space-y-6">
          <Skeleton className="h-[420px]" />
          <div className="grid gap-6 lg:grid-cols-5">
            <Skeleton className="h-72 lg:col-span-3" />
            <Skeleton className="h-72 lg:col-span-2" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {u ? (
            <>
              <MetricAreaChart
                key={period}
                variant="bar"
                data={u.series.map((s, i) => ({ ...s, ...data.sales.series[i] }))}
                metrics={[
                  {
                    key: 'visits',
                    prevKey: 'visitsPrev',
                    label: 'Kunjungan',
                    value: numberFmt.format(u.totals.visits),
                    sub: `${numberFmt.format(u.totals.visitors)} pengunjung unik`,
                    trend: pctChange(u.totals.visits, u.totals.prev.visits),
                    format: (n) => numberFmt.format(n),
                  },
                  {
                    key: 'pageviews',
                    prevKey: 'pageviewsPrev',
                    label: 'Tampilan Halaman',
                    value: numberFmt.format(u.totals.pageviews),
                    trend: pctChange(u.totals.pageviews, u.totals.prev.pageviews),
                    format: (n) => numberFmt.format(n),
                  },
                  (() => {
                    const conv = u.totals.visitors ? (data.sales.paidOrders / u.totals.visitors) * 100 : 0;
                    const convPrev = u.totals.prev.visitors
                      ? (data.sales.paidOrdersPrev / u.totals.prev.visitors) * 100
                      : 0;
                    return {
                      key: 'orders',
                      prevKey: 'ordersPrev',
                      label: 'Konversi',
                      value: `${conv.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`,
                      sub: `${numberFmt.format(data.sales.paidOrders)} pesanan dibayar`,
                      trend: pctChange(conv, convPrev),
                      format: (n: number) => numberFmt.format(n),
                    };
                  })(),
                ]}
              />

              <div className="grid gap-6 lg:grid-cols-5">
                <Card
                  title="Alur Pembelian"
                  description="Pengunjung unik yang mencapai tiap langkah"
                  className="lg:col-span-3"
                >
                  <FunnelChart steps={u.funnel} />
                </Card>
                <Card title="Perangkat" className="lg:col-span-2">
                  <DeviceDonut devices={u.devices} />
                </Card>
              </div>

              <CheckoutFormCard form={u.checkoutForm} />

              <ContactClicksCard contacts={u.contacts} />
            </>
          ) : (
            <TrafficUnavailable status={data.trafficStatus === 'error' ? 'error' : 'not_configured'} />
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {u && (
              <>
                <Card title="Sumber Trafik">
                  {u.referrers.length ? (
                    <RankedList items={u.referrers} columnLabel="Sumber" />
                  ) : (
                    <EmptyNote>Belum ada data.</EmptyNote>
                  )}
                </Card>
                <Card title="Halaman Teratas">
                  {u.paths.length ? (
                    <RankedList items={u.paths} columnLabel="Halaman" valueLabel="Tampilan" />
                  ) : (
                    <EmptyNote>Belum ada data.</EmptyNote>
                  )}
                </Card>
                <Card title="Negara">
                  {u.countries.length ? (
                    <RankedList
                      items={u.countries.map((c) => {
                        const { label, flag } = countryLabel(c.code);
                        return { label, prefix: flag, value: c.value };
                      })}
                      columnLabel="Negara"
                    />
                  ) : (
                    <EmptyNote>Belum ada data.</EmptyNote>
                  )}
                </Card>
              </>
            )}
            <Card title="Produk Terlaris" action={{ label: 'Semua produk', href: '/admin/products' }}>
              {data.topProducts.length === 0 ? (
                <EmptyNote>Belum ada penjualan pada periode ini.</EmptyNote>
              ) : (
                <ul className="px-6 pb-4 divide-y divide-neutral-100">
                  {data.topProducts.map((p, i) => (
                    <li key={p.productId} className="flex items-center gap-3 py-2.5 first:pt-0">
                      <span className="w-4 text-xs font-medium text-neutral-400 tabular-nums">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-neutral-900 truncate">{p.name}</p>
                        <p className="text-xs text-neutral-500">{p.units} terjual</p>
                      </div>
                      <span className="text-sm font-medium tabular-nums text-neutral-900">
                        {p.revenueIdr ? compactRupiah(p.revenueIdr) : '—'}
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
