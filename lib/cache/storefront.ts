import { createHash } from 'node:crypto';
import { revalidateTag } from 'next/cache';

export const CATALOGUE_TAG = 'storefront:catalogue';
export const PRODUCT_TAXONOMY_TAG = 'storefront:product-taxonomy';
export const RELATED_ALL_TAG = 'storefront:related:all';

export const productTag = (slug: string) =>
  `storefront:product:${createHash('sha256').update(slug).digest('hex')}`;
export const relatedCategoryTag = (id: string) => `storefront:related:category:${id}`;
export const relatedBrandTag = (id: string) => `storefront:related:brand:${id}`;

interface ProductCacheTarget {
  slug: string;
  categoryId?: string | null;
  brandId?: string | null;
}

/** Call after a successful write, passing both versions when a slug/category changes. */
export function invalidateStorefrontProducts(...versions: ProductCacheTarget[]) {
  const tags = new Set([CATALOGUE_TAG, RELATED_ALL_TAG]);
  for (const product of versions) {
    tags.add(productTag(product.slug));
    if (product.categoryId) tags.add(relatedCategoryTag(product.categoryId));
    if (product.brandId) tags.add(relatedBrandTag(product.brandId));
  }
  // Mutations use Route Handlers: expire now so the next visitor gets fresh data.
  // Full Route Cache entries depending on these data tags expire in every locale.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
}

export function invalidateStorefrontTaxonomy() {
  revalidateTag(CATALOGUE_TAG, { expire: 0 });
  revalidateTag(PRODUCT_TAXONOMY_TAG, { expire: 0 });
}
