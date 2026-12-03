import { createHash } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';

export const CATALOGUE_TAG = 'storefront:catalogue';
export const PRODUCT_TAXONOMY_TAG = 'storefront:product-taxonomy';
export const RELATED_ALL_TAG = 'storefront:related:all';
export const BLOG_TAG = 'storefront:blog';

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

/**
 * Blog posts are scheduled ahead (future `publishedAt`) or edited straight in
 * the DB, so nothing writes through the app when one goes live. The daily
 * cron (app/api/cron/indexnow) calls this when a post became due, instead of
 * the blog re-rendering on a short timer. Every locale is covered: the route
 * patterns include the [locale] segment.
 */
export function invalidateStorefrontBlog() {
  revalidateTag(BLOG_TAG, { expire: 0 });
  revalidatePath('/[locale]/(store)/blog', 'page');
  revalidatePath('/[locale]/(store)/blog/[slug]', 'page');
  // The homepage lists the latest posts.
  revalidatePath('/[locale]/(store)', 'page');
}
