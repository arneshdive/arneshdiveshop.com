import { beforeEach, expect, it, vi } from 'vitest';
import { PgDialect } from 'drizzle-orm/pg-core';
import { CATEGORY_SLUG_ALIASES } from '@/lib/constants/category-aliases';

const { findCategory, findProducts, findCategories, findBrands, select } = vi.hoisted(() => ({
  findCategory: vi.fn(),
  findProducts: vi.fn(),
  findCategories: vi.fn(),
  findBrands: vi.fn(),
  select: vi.fn(),
}));
vi.mock('next/cache', () => ({ unstable_cache: <T>(callback: T) => callback }));
vi.mock('@/lib/db', async () => {
  const schema = await import('@/lib/db/schema');
  return {
    ...schema,
    db: { select, query: {
      categories: { findFirst: findCategory, findMany: findCategories },
      brands: { findMany: findBrands },
      products: { findMany: findProducts },
    } },
  };
});

import { searchProducts, searchProductsWithFacets } from './products';

const dialect = new PgDialect();
beforeEach(() => {
  vi.clearAllMocks();
  findProducts.mockResolvedValue([]);
});

it.each(Object.entries(CATEGORY_SLUG_ALIASES))('resolves API category alias %s to %s', async (source, target) => {
  findCategory.mockResolvedValue({ id: 'surviving-id' });
  await searchProducts({ category: source });
  expect(dialect.sqlToQuery(findCategory.mock.calls[0]![0].where).params).toEqual([target]);
  const query = dialect.sqlToQuery(findProducts.mock.calls[0]![0].where);
  expect(query.params).toEqual([true, 'surviving-id']);
  expect(query.sql).toContain('"products"."deleted_at" is null');
});

it('returns no matches for a missing category instead of removing its filter', async () => {
  findCategory.mockResolvedValue(undefined);
  await searchProducts({ category: 'missing-category' });
  const query = dialect.sqlToQuery(findProducts.mock.calls[0]![0].where);
  expect(query.sql).toContain('false');
});

it('still supports category UUID filters without a slug lookup', async () => {
  const id = 'f016b59b-1b5f-4c0f-b63a-b609af2a82a6';
  await searchProducts({ category: id });
  expect(findCategory).not.toHaveBeenCalled();
  expect(dialect.sqlToQuery(findProducts.mock.calls[0]![0].where).params).toEqual([true, id]);
});

it('groups facet counts while ignoring only the facet’s own selection', async () => {
  const categoryId = 'f016b59b-1b5f-4c0f-b63a-b609af2a82a6';
  const brandId = '296846ae-399d-4cdd-8301-7b813a21b85c';
  findCategories.mockResolvedValue([{ id: categoryId }, { id: 'other-category' }]);
  findBrands.mockResolvedValue([{ id: brandId }, { id: 'other-brand' }]);

  const queries: { where: ReturnType<typeof vi.fn>; groupBy: ReturnType<typeof vi.fn> }[] = [];
  select.mockImplementation(() => {
    const query = {
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      groupBy: vi.fn(),
      then: (resolve: (rows: unknown[]) => unknown) => Promise.resolve([{ count: '2' }]).then(resolve),
    };
    query.groupBy.mockResolvedValue(queries.length === 1
      ? [{ id: categoryId, count: '3' }, { id: 'other-category', count: '1' }, { id: null, count: '1' }]
      : [{ id: brandId, count: '2' }]);
    queries.push(query);
    return query;
  });

  const result = await searchProductsWithFacets({ category: categoryId, brand: brandId, search: 'fin', limit: 1 });
  const params = queries.map((query) => dialect.sqlToQuery(query.where.mock.calls[0]![0]).params);
  expect(params[0]).toEqual([true, '%fin%', '%fin%', categoryId, brandId]);
  expect(params[1]).toEqual([true, '%fin%', '%fin%', brandId]);
  expect(params[2]).toEqual([true, '%fin%', '%fin%', categoryId]);
  expect(result.total).toBe(2);
  expect(result.categoryDistribution).toEqual({ [categoryId]: 3, 'other-category': 1 });
  expect(result.brandDistribution).toEqual({ [brandId]: 2 });
  // Product list, total, categories, brands, and two grouped counts: six queries.
  expect(findProducts).toHaveBeenCalledTimes(1);
  expect(findCategories).toHaveBeenCalledTimes(1);
  expect(findBrands).toHaveBeenCalledTimes(1);
  expect(select).toHaveBeenCalledTimes(3);
});
