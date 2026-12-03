'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { Plus } from 'lucide-react';
import { AnimatedButton } from '@/components/ui/animated-button';
import { Pagination } from '@/components/ui/pagination';
import { useCategories, type CategoryWithCount } from '@/lib/hooks/use-categories';
import { TableSkeleton } from '@/components/admin/skeletons';
import { CategoryDrawer } from '@/components/admin/categories/category-drawer';
import { clickableRowProps } from '@/components/admin/clickable-row';

export default function CategoriesPage() {
  const [page, setPage] = useState(1);
  const { categories, pagination, isLoading, ...actions } = useCategories(page);
  // `category` is kept while the drawer closes so its content doesn't flip to
  // the empty "create" form during the slide-out animation.
  const [drawer, setDrawer] = useState<{ open: boolean; category: CategoryWithCount | null }>({
    open: false,
    category: null,
  });

  const openCategory = (category: CategoryWithCount | null) => setDrawer({ open: true, category });
  const closeDrawer = () => setDrawer((prev) => ({ ...prev, open: false }));

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Kategori</h1>
          <p className="text-sm text-neutral-500 mt-1">Kelola kategori produk toko Anda</p>
        </div>
        {categories.length > 0 && (
          <AnimatedButton onClick={() => openCategory(null)} size="xs">
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium tracking-wide">Tambah Kategori</span>
          </AnimatedButton>
        )}
      </div>

      {/* Loading State */}
      {isLoading && <TableSkeleton columns={4} label="Memuat kategori" />}

      {/* Empty State */}
      {!isLoading && categories.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center mb-4">
            <Icon icon="solar:folder-linear" className="w-8 h-8 text-neutral-400" />
          </div>
          <p className="text-neutral-600 font-medium tracking-tight mb-1">Belum ada kategori</p>
          <p className="text-sm text-neutral-500 mb-6">
            Mulai tambahkan kategori untuk produk Anda
          </p>
          <AnimatedButton onClick={() => openCategory(null)} size="xs">
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium tracking-wide">Tambah Kategori</span>
          </AnimatedButton>
        </div>
      )}

      {/* Category List */}
      {!isLoading && categories.length > 0 && (
        <>
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Kategori
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Slug
                  </th>
                  <th className="text-center px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider w-20">
                    Produk
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider hidden md:table-cell">
                    Deskripsi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    {...clickableRowProps(() => openCategory(category as CategoryWithCount))}
                    className="hover:bg-neutral-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-neutral-50"
                  >
                    <td className="px-6 py-4">
                      <span className="font-medium text-neutral-900">{category.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-sm text-neutral-600 bg-neutral-50 px-2 py-1 rounded">
                        {category.slug}
                      </code>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {(category as CategoryWithCount).productCount > 0 ? (
                        <Link
                          href={`/admin/products?category=${category.id}`}
                          // Goes to the products page; don't also open the drawer.
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          {(category as CategoryWithCount).productCount}
                        </Link>
                      ) : (
                        <span className="text-xs text-neutral-400">0</span>
                      )}
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className="text-sm text-neutral-500 line-clamp-1">
                        {category.description || '-'}
                      </span>
                    </td>
                  </tr>
                ))}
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

      <CategoryDrawer open={drawer.open} category={drawer.category} onClose={closeDrawer} {...actions} />
    </div>
  );
}
