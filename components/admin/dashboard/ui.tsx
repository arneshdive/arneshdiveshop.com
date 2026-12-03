'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Period } from '@/lib/admin/periods';

const periodTabs: { value: Period; label: string }[] = [
  { value: 'today', label: 'Hari ini' },
  { value: '7d', label: '7 hari' },
  { value: '30d', label: '30 hari' },
];

/** One x-axis bucket; metric values are looked up by key. */
export type ChartPoint = { label: string; [metric: string]: number | string };

export const numberFmt = new Intl.NumberFormat('id-ID');

export function compactRupiah(cents: number) {
  const rupiah = cents / 100;
  const f = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 });
  if (rupiah >= 1_000_000_000) return `Rp ${f(rupiah / 1_000_000_000)} M`;
  if (rupiah >= 1_000_000) return `Rp ${f(rupiah / 1_000_000)} jt`;
  if (rupiah >= 1_000) return `Rp ${f(rupiah / 1_000)} rb`;
  return `Rp ${rupiah}`;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-neutral-200/60 ${className}`} />;
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-neutral-200 px-6 py-12 text-center">
      <p className="text-sm text-neutral-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 text-sm font-medium text-neutral-900 underline underline-offset-4"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="px-6 pb-8 pt-2 text-sm text-neutral-400">{children}</p>;
}

export function PageHeader({
  title,
  subtitle,
  period,
  onPeriodChange,
}: {
  title: string;
  subtitle: string;
  period: Period;
  onPeriodChange: (p: Period) => void;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">{title}</h1>
        <p className="text-sm text-neutral-500 mt-1">{subtitle}</p>
      </div>
      <div className="inline-flex rounded-xl bg-neutral-200/60 p-1">
        {periodTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onPeriodChange(tab.value)}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-all ${
              period === tab.value
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Card({
  title,
  description,
  action,
  className = '',
  children,
}: {
  title?: string;
  description?: string;
  action?: { label: string; href: string };
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`bg-white rounded-2xl border border-neutral-200 ${className}`}>
      {title && (
        <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-neutral-900">{title}</h2>
            {description && <p className="text-sm text-neutral-500 mt-0.5">{description}</p>}
          </div>
          {action && (
            <Link
              href={action.href}
              className="text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors whitespace-nowrap"
            >
              {action.label}
            </Link>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

function TrendText({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="text-xs font-medium text-neutral-400">Baru</span>;
  }
  const up = value >= 0;
  return (
    <span className={`text-xs font-medium ${up ? 'text-emerald-600' : 'text-rose-600'}`}>
      {up ? '↑' : '↓'} {Math.abs(value).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%
    </span>
  );
}

// ----------------------------------------------------------------------------
// Interactive area chart: metric tabs on top, chart below (shadcn-style)
// ----------------------------------------------------------------------------

export type MetricTab = {
  key: string;
  prevKey: string;
  label: string;
  value: string;
  sub?: string;
  trend: number | null;
  format: (n: number) => string;
};

export function MetricAreaChart({
  data,
  metrics,
  variant = 'area',
}: {
  data: ChartPoint[];
  metrics: MetricTab[];
  /** 'bar' renders grouped columns: this period (dark) next to the previous one (light). */
  variant?: 'area' | 'bar';
}) {
  const [activeKey, setActiveKey] = useState(metrics[0]!.key);
  const active = metrics.find((m) => m.key === activeKey) ?? metrics[0]!;
  const gradientId = `fill-${active.key}`;

  return (
    <Card>
      <div className="grid grid-cols-2 sm:flex border-b border-neutral-100">
        {metrics.map((m) => {
          const selected = m.key === active.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setActiveKey(m.key)}
              className={`relative flex-1 text-left px-6 py-5 transition-colors sm:border-r last:border-r-0 border-neutral-100 ${
                selected ? 'bg-neutral-50/80' : 'hover:bg-neutral-50/50'
              } first:rounded-tl-2xl last:rounded-tr-2xl`}
            >
              <p className="text-xs font-medium text-neutral-500">{m.label}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-neutral-900 tabular-nums">{m.value}</p>
              <div className="mt-1 flex items-center gap-2">
                <TrendText value={m.trend} />
                {m.sub && <span className="text-xs text-neutral-400 truncate">{m.sub}</span>}
              </div>
              {selected && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-neutral-900" />}
            </button>
          );
        })}
      </div>

      <div className="px-2 pt-6 pb-4 sm:px-4">
        <ResponsiveContainer width="100%" height={280}>
          {variant === 'bar' ? (
          <BarChart data={data} margin={{ top: 4, right: 16, left: 8, bottom: 0 }} barGap={3} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke="var(--color-neutral-100)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={24}
              tick={{ fontSize: 12, fill: 'var(--color-neutral-400)' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(v: number) => active.format(v)}
              tick={{ fontSize: 12, fill: 'var(--color-neutral-400)' }}
            />
            <Tooltip
              cursor={{ fill: 'var(--color-neutral-50)' }}
              content={({ active: isActive, payload, label }) => {
                if (!isActive || !payload?.length) return null;
                const point = payload[0]!.payload as ChartPoint;
                return (
                  <div className="rounded-xl border border-neutral-200 bg-white/95 px-3 py-2.5 text-xs shadow-lg backdrop-blur">
                    <p className="font-medium text-neutral-900 mb-1.5">{label}</p>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm bg-neutral-900" />
                      <span className="text-neutral-500">Periode ini</span>
                      <span className="ml-auto pl-4 font-medium tabular-nums text-neutral-900">
                        {active.format(Number(point[active.key]))}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-neutral-300" />
                      <span className="text-neutral-500">Sebelumnya</span>
                      <span className="ml-auto pl-4 tabular-nums text-neutral-500">
                        {active.format(Number(point[active.prevKey]))}
                      </span>
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey={active.prevKey} fill="var(--color-neutral-200)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey={active.key} fill="var(--color-neutral-900)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
          ) : (
          <AreaChart data={data} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-neutral-900)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--color-neutral-900)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--color-neutral-100)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={24}
              tick={{ fontSize: 12, fill: 'var(--color-neutral-400)' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(v: number) => active.format(v)}
              tick={{ fontSize: 12, fill: 'var(--color-neutral-400)' }}
            />
            <Tooltip
              cursor={{ stroke: 'var(--color-neutral-300)', strokeDasharray: '4 4' }}
              content={({ active: isActive, payload, label }) => {
                if (!isActive || !payload?.length) return null;
                const point = payload[0]!.payload as ChartPoint;
                return (
                  <div className="rounded-xl border border-neutral-200 bg-white/95 px-3 py-2.5 text-xs shadow-lg backdrop-blur">
                    <p className="font-medium text-neutral-900 mb-1.5">{label}</p>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm bg-neutral-900" />
                      <span className="text-neutral-500">Periode ini</span>
                      <span className="ml-auto pl-4 font-medium tabular-nums text-neutral-900">
                        {active.format(Number(point[active.key]))}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-2.5 h-2.5 rounded-sm border border-dashed border-neutral-400" />
                      <span className="text-neutral-500">Sebelumnya</span>
                      <span className="ml-auto pl-4 tabular-nums text-neutral-500">
                        {active.format(Number(point[active.prevKey]))}
                      </span>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              dataKey={active.prevKey}
              type="monotone"
              stroke="var(--color-neutral-300)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              fill="none"
              activeDot={false}
            />
            <Area
              dataKey={active.key}
              type="monotone"
              stroke="var(--color-neutral-900)"
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'white' }}
            />
          </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

// ----------------------------------------------------------------------------
// Ranked list with soft background bars (Umami/Vercel-analytics style)
// ----------------------------------------------------------------------------

export function RankedList({
  items,
  columnLabel,
  valueLabel = 'Pengunjung',
  max: maxOverride,
}: {
  items: { label: string; value: number; prefix?: string; /** Text shown instead of the number, e.g. "33% · 1/3". */ display?: string }[];
  columnLabel: string;
  valueLabel?: string;
  /** Value of a full-width bar; defaults to the largest item (pass 100 for percentages). */
  max?: number;
}) {
  const max = maxOverride ?? Math.max(...items.map((i) => i.value));
  return (
    <div className="px-6 pb-6">
      <div className="flex justify-between text-xs font-medium text-neutral-400 mb-2">
        <span>{columnLabel}</span>
        <span>{valueLabel}</span>
      </div>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.label} className="relative flex items-center justify-between h-9 px-3 text-sm">
            <div
              className="absolute inset-y-0 left-0 rounded-lg bg-neutral-100"
              style={{ width: `${max ? Math.min((item.value / max) * 100, 100) : 0}%` }}
            />
            <span className="relative truncate text-neutral-700 pr-4">
              {item.prefix && <span className="mr-2">{item.prefix}</span>}
              {item.label}
            </span>
            <span className="relative tabular-nums font-medium text-neutral-900">{item.display ?? numberFmt.format(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
