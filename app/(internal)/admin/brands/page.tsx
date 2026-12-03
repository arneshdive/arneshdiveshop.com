'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { AnimatedButton } from '@/components/ui/animated-button';
import { Pagination } from '@/components/ui/pagination';
import { useBrands } from '@/lib/hooks/use-brands';
import type { Brand } from '@/lib/db/schema';
import { TableSkeleton } from '@/components/admin/skeletons';
import { BrandDrawer } from '@/components/admin/brands/brand-drawer';
import { clickableRowProps } from '@/components/admin/clickable-row';

const FALLBACK_LOGO_ICON = 'solar:tag-linear';

export default function BrandsPage() {
  const [page, setPage] = useState(1);
  const { brands, pagination, isLoading, ...actions } = useBrands(page);
  // `brand` is kept while the drawer closes so its content doesn't flip to
  // the empty "create" form during the slide-out animation.
  const [drawer, setDrawer] = useState<{ open: boolean; brand: Brand | null }>({ open: false, brand: null });
  const [failedLogos, setFailedLogos] = useState<Set<string>>(new Set());

  // Keyed by URL so one broken logo doesn't take the others down with it, and
  // functional so two failures in the same tick both stick.
  const markLogoFailed = (logoUrl: string) => {
    setFailedLogos(prev => new Set([...prev, logoUrl]));
  };

  const openBrand = (brand: Brand | null) => setDrawer({ open: true, brand });
  const closeDrawer = () => setDrawer((prev) => ({ ...prev, open: false }));

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Merek</h1>
          <p className="text-sm text-neutral-500 mt-1">Kelola merek produk toko Anda</p>
        </div>
        {brands.length > 0 && (
          <AnimatedButton onClick={() => openBrand(null)} size="xs">
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium tracking-wide">Tambah Merek</span>
          </AnimatedButton>
        )}
      </div>

      {/* Loading State */}
      {isLoading && <TableSkeleton columns={3} label="Memuat merek" />}

      {/* Empty State */}
      {!isLoading && brands.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center mb-4">
            <Icon icon="solar:tag-linear" className="w-8 h-8 text-neutral-400" />
          </div>
          <p className="text-neutral-600 font-medium tracking-tight mb-1">Belum ada merek</p>
          <p className="text-sm text-neutral-500 mb-6">
            Mulai tambahkan merek untuk produk Anda
          </p>
          <AnimatedButton onClick={() => openBrand(null)} size="xs">
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium tracking-wide">Tambah Merek</span>
          </AnimatedButton>
        </div>
      )}

      {/* Brand List — click a row to view/edit it in the drawer */}
      {!isLoading && brands.length > 0 && (
        <>
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Merek
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Slug
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider hidden md:table-cell">
                    Deskripsi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {brands.map((brand) => {
                  // Captured in a const so the null-check narrows inside
                  // onError, where `brand.logoUrl` would re-widen.
                  const logoUrl = brand.logoUrl;
                  const showLogo = !!logoUrl && !failedLogos.has(logoUrl);

                  return (
                  <tr
                    key={brand.id}
                    {...clickableRowProps(() => openBrand(brand))}
                    className="hover:bg-neutral-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-neutral-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {showLogo ? (
                          <Image
                            src={logoUrl}
                            alt={brand.name}
                            width={40}
                            height={40}
                            unoptimized
                            className="w-10 h-10 rounded-lg object-cover"
                            onError={() => markLogoFailed(logoUrl)}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center">
                            <Icon icon={FALLBACK_LOGO_ICON} className="w-5 h-5 text-neutral-400" />
                          </div>
                        )}
                        <span className="font-medium text-neutral-900">{brand.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-sm text-neutral-600 bg-neutral-50 px-2 py-1 rounded">
                        {brand.slug}
                      </code>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className="text-sm text-neutral-500 line-clamp-1">
                        {brand.description || '-'}
                      </span>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <BrandDrawer open={drawer.open} brand={drawer.brand} onClose={closeDrawer} {...actions} />
    </div>
  );
}
