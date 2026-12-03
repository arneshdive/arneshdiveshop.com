import { beforeEach, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  getProductById: vi.fn(),
  invalidate: vi.fn(),
  returning: vi.fn(),
}));
vi.mock('@/lib/auth/admin', () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock('@/lib/cache/storefront', () => ({ invalidateStorefrontProducts: mocks.invalidate }));
vi.mock('@/lib/queries/products', () => ({
  getProductById: mocks.getProductById,
  getExistingSlugs: async () => [],
  getProducts: vi.fn(), getProductsCount: vi.fn(),
}));
vi.mock('@/lib/db', async () => {
  const schema = await import('@/lib/db/schema');
  const write = () => ({
    values() { return this; }, set() { return this; }, where() { return this; },
    returning: mocks.returning,
  });
  return {
    ...schema,
    db: {
      insert: write, update: write,
      delete: () => ({ where: async () => undefined }),
      query: {
        categories: { findFirst: async () => ({ id: 'category' }) },
        productVariants: { findFirst: async () => ({ id: 'variant', productId: 'product' }) },
      },
    },
  };
});

import { POST as createProduct } from '../route';
import { PATCH as editProduct, DELETE as deleteProduct } from './route';
import { PATCH as toggleProduct } from './toggle/route';
import { POST as createVariant } from './variants/route';
import { PATCH as editVariant, DELETE as deleteVariant } from './variants/[variantId]/route';

const product = { id: 'product', slug: 'old-slug', categoryId: 'old-category', brandId: null, priceCents: 100 };
const updated = { ...product, slug: 'new-slug', categoryId: 'new-category' };
const context = () => ({ params: Promise.resolve({ id: 'product', variantId: 'variant' }) });
const request = (method: string, body?: unknown) => new NextRequest('https://example.com/api/products/product', {
  method, ...(body ? { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } } : {}),
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireAdmin.mockResolvedValue({ authorized: true });
  mocks.getProductById.mockResolvedValue(product);
  mocks.returning.mockResolvedValue([updated]);
});

it('invalidates old and new slug/category only after a successful product edit', async () => {
  const response = await editProduct(request('PATCH', { slug: updated.slug, categoryId: updated.categoryId }), context());
  expect(response.status).toBe(200);
  expect(mocks.invalidate).toHaveBeenCalledExactlyOnceWith(product, updated);
  expect(mocks.returning.mock.invocationCallOrder[0]).toBeLessThan(mocks.invalidate.mock.invocationCallOrder[0]!);
});

it('invalidates the newly created slug, including any cached missing-product lookup', async () => {
  const response = await createProduct(request('POST', {
    name: 'New Fin', categoryId: 'category', divingTypes: ['freediving'], images: ['https://example.com/fin.webp'],
  }));
  expect(response.status).toBe(201);
  expect(mocks.invalidate).toHaveBeenCalledExactlyOnceWith(updated);
});

type Handler = (request: NextRequest, ctx: ReturnType<typeof context>) => Promise<Response>;
it.each<[string, Handler, string, unknown]>([
  ['product deletion', deleteProduct, 'DELETE', undefined],
  ['product toggle', toggleProduct, 'PATCH', { field: 'isActive', value: false }],
  ['variant creation', createVariant, 'POST', { name: 'Blue', options: { Color: 'Blue' }, priceCents: 200 }],
  ['variant edit', editVariant, 'PATCH', { priceCents: 200 }],
  ['variant deletion', deleteVariant, 'DELETE', undefined],
])('invalidates product data and lists after %s', async (_name, handler, method, body) => {
  const response = await handler(request(method, body), context());
  expect(response.status).toBeLessThan(300);
  expect(mocks.invalidate).toHaveBeenCalledExactlyOnceWith(product);
});

it('leaves caches intact when authentication or validation fails', async () => {
  mocks.requireAdmin.mockResolvedValueOnce({ authorized: false, error: NextResponse.json({ error: 'unauthorized' }, { status: 401 }) });
  expect((await editProduct(request('PATCH', { priceCents: 200 }), context())).status).toBe(401);
  expect((await editProduct(request('PATCH', { priceCents: -1 }), context())).status).toBe(400);
  expect(mocks.invalidate).not.toHaveBeenCalled();
});
