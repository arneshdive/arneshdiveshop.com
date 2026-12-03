'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/ui/empty-state';
import { ProductCard } from '@/components/product/product-card';
import { useWishlistStore } from '@/lib/store/wishlist';

type WishlistProduct = React.ComponentProps<typeof ProductCard>['product'];

async function fetchWishlist(): Promise<{ products: WishlistProduct[] }> {
  const response = await fetch('/api/wishlist?include=products', { cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 401 ? 'UNAUTHORIZED' : 'FETCH_FAILED');
  return response.json();
}

export default function WishlistPage() {
  const t = useTranslations('wishlist.page');
  const ids = useWishlistStore((s) => s.ids);
  const loaded = useWishlistStore((s) => s.loaded);
  const load = useWishlistStore((s) => s.load);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['wishlist'],
    queryFn: fetchWishlist,
  });

  useEffect(() => {
    load();
  }, [load]);

  // Un-hearting a card here removes it straight away (and "Batalkan" brings
  // it back): the store is the live truth, the fetched list just supplies
  // the card details.
  const products = (data?.products ?? []).filter((p) => !loaded || ids.has(p.id));

  const title = (
    <div className="mb-6 md:mb-8">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{t('title')}</h1>
      {products.length > 0 && (
        <p className="mt-1 text-neutral-500">{t('count', { count: products.length })}</p>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div>
        {title}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6" aria-busy="true">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-lg bg-neutral-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {title}
        <EmptyState
          icon="solar:danger-triangle-linear"
          title={t('errorTitle')}
          description={t('errorDescription')}
          ctaLabel={t('retry')}
          onClick={() => refetch()}
        />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div>
        {title}
        <EmptyState
          icon="solar:heart-linear"
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          ctaLabel={t('emptyCta')}
          ctaHref="/produk"
        />
      </div>
    );
  }

  return (
    <div>
      {title}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
