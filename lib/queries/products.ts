import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { CATALOGUE_TAG, PRODUCT_TAXONOMY_TAG, RELATED_ALL_TAG, productTag, relatedCategoryTag, relatedBrandTag } from '@/lib/cache/storefront';
import { db, products, productVariants, categories, brands } from '@/lib/db';
import { eq, isNull, desc, ilike, and, SQL, sql, or, gte, lte, between } from 'drizzle-orm';
import { computeProductPriceDisplay } from '@/lib/utils/product-pricing';
import { canonicalCategorySlug } from '@/lib/constants/category-aliases';

export interface ProductFilters {
  category?: string;        // Category ID or slug
  brand?: string;           // Brand ID or slug
  divingType?: string;      // 'freediving' or 'scuba'
  isActive?: boolean;
  isNewArrival?: boolean;
  isOnSale?: boolean;
  isFeatured?: boolean;
  search?: string;          // Keyword search (name and description)
  minPrice?: number;        // Price in cents
  maxPrice?: number;        // Price in cents
  sort?: string;            // 'newest' (default) | 'price-asc' | 'price-desc' | 'popular'
  limit?: number;
  offset?: number;
}

/**
 * Resolve category filter to ID (handles both ID and slug)
 */
async function resolveCategoryId(categoryFilter: string): Promise<string | null> {
  // Check if it's a valid UUID format (ID)
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(categoryFilter);
  
  if (isUuid) {
    return categoryFilter;
  }
  
  // Otherwise, look up by slug
  const category = await db.query.categories.findFirst({
    where: eq(categories.slug, canonicalCategorySlug(categoryFilter)),
  });
  
  return category?.id || null;
}

/**
 * Resolve brand filter to ID (handles both ID and slug)
 */
async function resolveBrandId(brandFilter: string): Promise<string | null> {
  // Check if it's a valid UUID format (ID)
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(brandFilter);
  
  if (isUuid) {
    return brandFilter;
  }
  
  // Otherwise, look up by slug
  const brand = await db.query.brands.findFirst({
    where: eq(brands.slug, brandFilter),
  });
  
  return brand?.id || null;
}

/**
 * Every WHERE clause implied by a filter set, in one place.
 *
 * A list query and its matching count query MUST be built from the same
 * conditions or the pagination lies: the admin list used to be counted with
 * `isActive` alone, so `totalPages` was wrong the moment any other filter was
 * applied. Keeping one builder means a filter can never be added to one query
 * and forgotten in the other.
 *
 * `defaultActiveOnly` is the single behavioural difference between the
 * storefront and the admin: the storefront hides inactive products unless
 * asked, the admin shows exactly what it filtered for.
 */
async function buildProductConditions(
  filters: ProductFilters | undefined,
  { defaultActiveOnly }: { defaultActiveOnly: boolean },
): Promise<SQL[]> {
  const conditions: SQL[] = [isNull(products.deletedAt)];

  if (filters?.isActive !== undefined) {
    conditions.push(eq(products.isActive, filters.isActive));
  } else if (defaultActiveOnly) {
    conditions.push(eq(products.isActive, true));
  }

  // Keyword search - search in both name and description (case-insensitive)
  if (filters?.search) {
    const searchTerm = `%${filters.search}%`;
    conditions.push(
      or(
        ilike(products.name, searchTerm),
        ilike(products.description, searchTerm)
      )!
    );
  }

  // Category filter (supports both ID and slug)
  if (filters?.category) {
    const categoryId = await resolveCategoryId(filters.category);
    // A missing category must not silently turn a filtered link into the
    // entire catalog. Legacy slugs resolve to their surviving category above.
    conditions.push(categoryId ? eq(products.categoryId, categoryId) : sql`false`);
  }

  // Brand filter (supports both ID and slug)
  if (filters?.brand) {
    const brandId = await resolveBrandId(filters.brand);
    if (brandId) {
      conditions.push(eq(products.brandId, brandId));
    }
  }

  // Featured filter
  if (filters?.isFeatured !== undefined) {
    conditions.push(eq(products.isFeatured, filters.isFeatured));
  }

  // Diving type filter (array contains)
  if (filters?.divingType) {
    conditions.push(sql`${products.divingTypes} @> ARRAY[${filters.divingType}]::diving_type[]`);
  }

  // New arrival filter
  if (filters?.isNewArrival !== undefined) {
    conditions.push(eq(products.isNewArrival, filters.isNewArrival));
  }

  // On sale filter
  if (filters?.isOnSale !== undefined) {
    conditions.push(eq(products.isOnSale, filters.isOnSale));
  }

  // Price range filters
  if (filters?.minPrice !== undefined && filters?.maxPrice !== undefined) {
    conditions.push(between(products.priceCents, filters.minPrice, filters.maxPrice));
  } else if (filters?.minPrice !== undefined) {
    conditions.push(gte(products.priceCents, filters.minPrice));
  } else if (filters?.maxPrice !== undefined) {
    conditions.push(lte(products.priceCents, filters.maxPrice));
  }

  return conditions;
}

/**
 * Search products with filters (excluding soft-deleted)
 * For storefront: only returns active products by default
 */
export async function searchProducts(filters?: ProductFilters) {
  const conditions = await buildProductConditions(filters, { defaultActiveOnly: true });
  return queryProducts(conditions, filters);
}

function queryProducts(conditions: SQL[], filters?: ProductFilters) {
  // Build query with pagination
  const limit = filters?.limit || 50;
  const offset = filters?.offset || 0;

  return db.query.products.findMany({
    where: and(...conditions),
    with: {
      category: true,
      brand: true,
      variants: true,
    },
    orderBy: getProductOrderBy(filters?.sort),
    limit,
    offset,
  });
}

/**
 * Resolve a storefront sort key to a DB order-by clause. Sorting must
 * happen here (not client-side on an already-paginated page) so that
 * page 2+ reflects the true global order instead of just re-sorting
 * whatever 24 rows happened to land on that page.
 */
function getProductOrderBy(sort?: string) {
  switch (sort) {
    case 'price-asc':
      return [sql`${products.priceCents} ASC`];
    case 'price-desc':
      return [sql`${products.priceCents} DESC`];
    case 'popular':
      return [
        sql`(CASE WHEN ${products.isNewArrival} OR ${products.isOnSale} THEN 1 ELSE 0 END) DESC`,
        desc(products.createdAt),
      ];
    default:
      return [desc(products.createdAt)];
  }
}

/**
 * Get count of products matching filters
 */
export async function searchProductsCount(filters?: ProductFilters): Promise<number> {
  const conditions = await buildProductConditions(filters, { defaultActiveOnly: true });
  return countProducts(conditions);
}

async function countProducts(conditions: SQL[]): Promise<number> {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(and(...conditions));

  return Number(result[0]?.count || 0);
}

/**
 * Search products plus everything the storefront PLP/search UI needs
 * around them: total count, the full category/brand lists (for filter
 * facets), and per-category/per-brand result counts for the current
 * filters. Shared by /api/search and the /produk page so both stay
 * in sync instead of maintaining two copies of this fan-out.
 */
async function queryProductsWithFacets(filters?: ProductFilters) {
  // A facet ignores its own selection while retaining every other filter.
  // Grouping counts in SQL keeps the number of queries independent of how
  // many categories or brands the catalogue contains.
  const [conditions, categoryConditions, brandConditions] = await Promise.all([
    buildProductConditions(filters, { defaultActiveOnly: true }),
    buildProductConditions({ ...filters, category: undefined }, { defaultActiveOnly: true }),
    buildProductConditions({ ...filters, brand: undefined }, { defaultActiveOnly: true }),
  ]);
  const [productResults, total, allCategories, allBrands, categoryCounts, brandCounts] = await Promise.all([
    queryProducts(conditions, filters),
    countProducts(conditions),
    db.query.categories.findMany({
      orderBy: [desc(categories.createdAt)],
    }),
    db.query.brands.findMany({
      orderBy: [desc(brands.createdAt)],
    }),
    db.select({ id: products.categoryId, count: sql<number>`count(*)` })
      .from(products)
      .where(and(...categoryConditions))
      .groupBy(products.categoryId),
    db.select({ id: products.brandId, count: sql<number>`count(*)` })
      .from(products)
      .where(and(...brandConditions))
      .groupBy(products.brandId),
  ]);

  const categoryIds = new Set(allCategories.map((category) => category.id));
  const brandIds = new Set(allBrands.map((brand) => brand.id));
  const categoryDistribution: Record<string, number> = {};
  for (const row of categoryCounts) {
    if (row.id && categoryIds.has(row.id)) {
      categoryDistribution[row.id] = Number(row.count);
    }
  }

  const brandDistribution: Record<string, number> = {};
  for (const row of brandCounts) {
    if (row.id && brandIds.has(row.id)) {
      brandDistribution[row.id] = Number(row.count);
    }
  }

  return {
    products: productResults,
    total,
    categories: allCategories,
    brands: allBrands,
    categoryDistribution,
    brandDistribution,
  };
}

const cachedSearchProductsWithFacets = unstable_cache(
  queryProductsWithFacets,
  ['storefront-search-v1'],
  { tags: [CATALOGUE_TAG], revalidate: false },
);

export function searchProductsWithFacets(filters?: ProductFilters) {
  // Stable key ordering lets the page and API reuse the same filter results.
  const normalized = Object.fromEntries(
    Object.entries(filters ?? {}).filter(([, value]) => value !== undefined).sort(([a], [b]) => a.localeCompare(b)),
  ) as ProductFilters;
  if (normalized.category) normalized.category = canonicalCategorySlug(normalized.category);
  return cachedSearchProductsWithFacets(normalized);
}

/**
 * Shape a DB product (as returned by searchProducts/searchProductsWithFacets)
 * into the flat, display-ready format the storefront PLP/search UI expects.
 */
export function formatProductForStorefront(product: Awaited<ReturnType<typeof searchProducts>>[number]) {
  const badges: string[] = [];
  if (product.isNewArrival) badges.push('Baru');
  if (product.isOnSale) badges.push('Sale');

  const priceInfo = computeProductPriceDisplay({
    priceCents: product.priceCents,
    compareAtPriceCents: product.compareAtPriceCents ?? null,
    variants: (product.variants || []).map((v) => ({
      isActive: v.isActive,
      priceCents: v.priceCents,
    })),
  });

  return {
    id: product.id,
    handle: product.slug,
    title: product.name,
    vendor: product.brand?.name,
    price: priceInfo.priceDisplay,
    priceRangeMin: priceInfo.priceRangeMin,
    priceRangeMax: priceInfo.priceRangeMax,
    compareAtPrice: priceInfo.compareAtPriceDisplay,
    badges,
    image: product.images?.[0] || undefined,
    secondaryImage: product.images?.[1] || undefined,
    variantId: (product.variants || []).find((v) => v.isActive)?.id,
    categoryId: product.categoryId,
    brandId: product.brandId ?? undefined,
    divingTypes: product.divingTypes,
    isNewArrival: product.isNewArrival,
    isOnSale: product.isOnSale,
    isActive: product.isActive,
    category: product.category,
    brand: product.brand,
  };
}

/**
 * Get all products (excluding soft-deleted)
 * @deprecated Use searchProducts for storefront
 */
export async function getProducts(filters?: ProductFilters) {
  const conditions = await buildProductConditions(filters, { defaultActiveOnly: false });

  return db.query.products.findMany({
    where: and(...conditions),
    with: {
      category: true,
      brand: true,
      variants: true,
    },
    orderBy: [desc(products.createdAt)],
    // Both stay optional: an absent limit/offset emits no LIMIT/OFFSET, which
    // is what the sitemap and homepage callers already rely on. `offset` was
    // silently dropped here before, so every admin page returned page 1.
    limit: filters?.limit,
    offset: filters?.offset,
  });
}

/** Public lists shared by the homepage, discovery feeds and sitemap. */
export const getStorefrontProducts = unstable_cache(
  (filters?: Omit<ProductFilters, 'isActive'>) => getProducts({ ...filters, isActive: true }),
  ['storefront-product-lists-v1'],
  { tags: [CATALOGUE_TAG], revalidate: false },
);

/**
 * Count of products matching the same filters `getProducts` would list.
 *
 * Shares `buildProductConditions` with `getProducts` on purpose — this is the
 * number the admin turns into `totalPages`, and a count built from a different
 * WHERE clause produces pages that are empty or unreachable.
 */
export async function getProductsCount(filters?: ProductFilters): Promise<number> {
  const conditions = await buildProductConditions(filters, { defaultActiveOnly: false });

  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(and(...conditions));

  return Number(result[0]?.count || 0);
}

/**
 * Get a single product by ID (excluding soft-deleted)
 */
export async function getProductById(id: string) {
  return db.query.products.findFirst({
    where: and(
      eq(products.id, id),
      isNull(products.deletedAt)
    ),
    with: {
      category: true,
      brand: true,
      variants: true,
    },
  });
}

/**
 * Get a single product by slug (excluding soft-deleted)
 * Wrapped in React's cache() so generateMetadata and the page component
 * share one DB query per request instead of fetching twice.
 */
export const getProductBySlug = cache((slug: string) => unstable_cache(
  async () => (await db.query.products.findFirst({
    where: and(eq(products.slug, slug), isNull(products.deletedAt)),
    with: {
      category: true,
      brand: true,
      variants: { where: eq(productVariants.isActive, true) },
    },
  })) ?? null,
  ['storefront-product-v1', slug],
  { tags: [productTag(slug), PRODUCT_TAXONOMY_TAG], revalidate: false },
)());

/**
 * Get all existing slugs for uniqueness check
 */
export async function getExistingSlugs(excludeId?: string) {
  const result = await db
    .select({ slug: products.slug })
    .from(products)
    .where(
      excludeId 
        ? and(isNull(products.deletedAt), sql`${products.id} != ${excludeId}`)
        : isNull(products.deletedAt)
    );
  return result.map(r => r.slug);
}

/**
 * Get related products (same category, excluding current product)
 * Limited to 4 products for the related products section
 */
function queryRelatedProducts(excludedIds: string[], categoryId: string | null, brandId: string | null, limit: number) {
  const scopeTag = categoryId ? relatedCategoryTag(categoryId) : brandId ? relatedBrandTag(brandId) : RELATED_ALL_TAG;
  return unstable_cache(
    async () => db.query.products.findMany({
      where: and(
        isNull(products.deletedAt),
        eq(products.isActive, true),
        ...excludedIds.map((id) => sql`${products.id} != ${id}`),
        ...(categoryId ? [eq(products.categoryId, categoryId)] : []),
        ...(brandId ? [eq(products.brandId, brandId)] : []),
      ),
      with: {
        category: true,
        brand: true,
        variants: { where: eq(productVariants.isActive, true) },
      },
      orderBy: [desc(products.createdAt)],
      limit,
    }),
    ['storefront-related-v1', JSON.stringify([excludedIds, categoryId, brandId, limit])],
    { tags: [scopeTag, PRODUCT_TAXONOMY_TAG], revalidate: false },
  )();
}

export async function getRelatedProducts(productId: string, categoryId: string | null, brandId?: string | null, limit = 4) {
  const results = await queryRelatedProducts([productId], categoryId, null, limit);
  if (results.length < limit && brandId && !categoryId) {
    results.push(...await queryRelatedProducts(
      [productId, ...results.map((product) => product.id)], null, brandId, limit - results.length,
    ));
  }
  if (results.length < limit) {
    results.push(...await queryRelatedProducts(
      [productId, ...results.map((product) => product.id)], null, null, limit - results.length,
    ));
  }
  return results;
}
