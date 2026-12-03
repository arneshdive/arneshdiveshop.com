/**
 * Loading placeholders for the admin pages. Each one mirrors the layout of
 * the content it stands in for, so swapping skeleton → data doesn't shift the
 * page. The same component is used for a route's loading state and for the
 * page's own "query still loading" state, so a navigation never shows two
 * different placeholders back to back.
 */

import { cn } from '@/lib/utils/cn';

export function Bone({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-md bg-neutral-200/70', className)} />;
}

/** Title + subtitle exactly as the real page header renders them. */
export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">{title}</h1>
      <p className="text-sm text-neutral-500 mt-1">{subtitle}</p>
    </div>
  );
}

/** Rows shaped like `OrderListItem`. */
export function OrderListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex-1 p-4 pt-3" role="status" aria-label="Memuat pesanan">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 space-y-2">
              <Bone className="h-4 w-40" />
              <Bone className="h-3 w-28" />
            </div>
            <Bone className="h-6 w-20 rounded-full" />
          </div>
          <div className="flex items-center justify-between">
            <Bone className="h-4 w-24" />
            <Bone className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Rows shaped like the product list cards. */
export function ProductListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2 pb-8" role="status" aria-label="Memuat produk">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-xl">
          <Bone className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Bone className="h-2.5 w-24" />
            <Bone className="h-4 w-2/3" />
            <Bone className="h-3.5 w-28" />
          </div>
          <Bone className="h-8 w-8 rounded-lg hidden sm:block" />
        </div>
      ))}
    </div>
  );
}

/** The left filter column on the products page. */
export function ProductFiltersSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="space-y-3">
          <Bone className="h-3 w-20" />
          <Bone className="h-9 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/** Card + table used by the brands, categories and users pages (rows open a drawer, no action column). */
export function TableSkeleton({ columns, rows = 6, label }: { columns: number; rows?: number; label: string }) {
  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden" role="status" aria-label={label}>
      <div className="flex gap-6 px-6 py-4 border-b border-neutral-100">
        {Array.from({ length: columns }, (_, i) => (
          <Bone key={i} className={cn('h-3', i === 0 ? 'w-1/3 max-w-24' : 'w-16')} />
        ))}
      </div>
      <div className="divide-y divide-neutral-100">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center gap-6 px-6 py-4">
            <div className="flex items-center gap-3 w-1/3">
              <Bone className="w-10 h-10 rounded-lg flex-shrink-0" />
              <Bone className="h-4 flex-1 max-w-40" />
            </div>
            {Array.from({ length: Math.max(columns - 1, 0) }, (_, c) => (
              <Bone key={c} className="h-3.5 w-24" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** White form cards, as used by settings and the product form. */
export function FormCardSkeleton({ fields = 3 }: { fields?: number }) {
  return (
    <div className="bg-white rounded-xl p-6 space-y-4" aria-hidden>
      <Bone className="h-4 w-36" />
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="space-y-1.5">
          <Bone className="h-3 w-20" />
          <Bone className="h-10 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/** Body of the product edit page (form column + preview column). */
export function ProductFormSkeleton() {
  return (
    <div className="flex gap-8" role="status" aria-label="Memuat produk">
      <div className="flex-1 space-y-6">
        <FormCardSkeleton fields={3} />
        <FormCardSkeleton fields={2} />
        <FormCardSkeleton fields={2} />
        <div className="bg-white rounded-xl p-6 space-y-4" aria-hidden>
          <Bone className="h-4 w-24" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Bone key={i} className="aspect-square rounded-lg" />
            ))}
          </div>
        </div>
      </div>
      <div className="hidden xl:block w-80 flex-shrink-0 space-y-4" aria-hidden>
        <div className="flex gap-3">
          <Bone className="h-10 flex-1 rounded-xl" />
          <Bone className="h-10 flex-1 rounded-xl" />
        </div>
        <Bone className="aspect-square w-full rounded-2xl" />
        <Bone className="h-4 w-3/4" />
        <Bone className="h-4 w-1/3" />
      </div>
    </div>
  );
}
