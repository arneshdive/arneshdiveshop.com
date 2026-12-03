import { beforeEach, expect, it, vi } from 'vitest';

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock('next/cache', () => ({ revalidateTag }));

import {
  CATALOGUE_TAG, PRODUCT_TAXONOMY_TAG, RELATED_ALL_TAG,
  productTag, relatedCategoryTag, relatedBrandTag,
  invalidateStorefrontProducts, invalidateStorefrontTaxonomy,
} from './storefront';

beforeEach(() => vi.clearAllMocks());

it('expires both versions of renamed or moved products and their dependent lists', () => {
  invalidateStorefrontProducts(
    { slug: 'old-fin', categoryId: 'old-category', brandId: 'brand' },
    { slug: 'new-fin', categoryId: 'new-category', brandId: 'brand' },
  );
  const tags = revalidateTag.mock.calls.map(([tag]) => tag);
  expect(new Set(tags)).toEqual(new Set([
    CATALOGUE_TAG, RELATED_ALL_TAG, productTag('old-fin'), productTag('new-fin'),
    relatedCategoryTag('old-category'), relatedCategoryTag('new-category'), relatedBrandTag('brand'),
  ]));
  expect(tags).not.toContain(productTag('unrelated-product'));
  expect(tags).not.toContain(PRODUCT_TAXONOMY_TAG);
  expect(tags).not.toContain('shop-settings');
  for (const [, profile] of revalidateTag.mock.calls) expect(profile).toEqual({ expire: 0 });
  expect(revalidateTag).toHaveBeenCalledTimes(tags.length);
});

it('invalidates taxonomy-dependent labels and facets without touching shop settings', () => {
  invalidateStorefrontTaxonomy();
  expect(revalidateTag.mock.calls).toEqual([
    [CATALOGUE_TAG, { expire: 0 }],
    [PRODUCT_TAXONOMY_TAG, { expire: 0 }],
  ]);
});

it('keeps tags bounded even for an arbitrarily long requested slug', () => {
  expect(productTag('a'.repeat(2000)).length).toBeLessThan(256);
  expect(productTag('a')).not.toBe(productTag('b'));
});
