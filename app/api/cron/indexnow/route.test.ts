import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  results: [] as Array<Array<{ slug: string }>>,
  invalidateStorefrontBlog: vi.fn(),
  submitToIndexNow: vi.fn(async (urls: string[]) => ({ submitted: urls.length, status: 200 })),
}));

// Each db.select()...where() resolves to the next queued result (posts, then products).
vi.mock('@/lib/db', () => {
  const chain = { from: () => chain, where: () => Promise.resolve(mocks.results.shift() ?? []) };
  return { db: { select: () => chain }, blogPosts: {}, products: {} };
});
vi.mock('drizzle-orm', () => ({ and: vi.fn(), eq: vi.fn(), gt: vi.fn(), isNull: vi.fn(), lte: vi.fn(), or: vi.fn() }));
vi.mock('@/lib/cache/storefront', () => ({ invalidateStorefrontBlog: mocks.invalidateStorefrontBlog }));
vi.mock('@/i18n/navigation', () => ({
  getPathname: ({ href, locale }: { href: string; locale: string }) => (locale === 'id' ? href : `/${locale}${href}`),
}));
vi.mock('@/lib/seo/indexnow', () => ({ submitToIndexNow: mocks.submitToIndexNow }));

import { GET } from './route';

const req = (auth?: string) =>
  new NextRequest('https://arneshdiveshop.com/api/cron/indexnow', { headers: auth ? { authorization: auth } : {} });

describe('GET /api/cron/indexnow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.results = [];
    delete process.env.CRON_SECRET;
  });

  it('refreshes the blog and submits every locale when a post went live', async () => {
    mocks.results = [[{ slug: 'new-post' }], []];
    const res = await GET(req());
    expect(res.status).toBe(200);
    expect(mocks.invalidateStorefrontBlog).toHaveBeenCalledOnce();
    const urls = mocks.submitToIndexNow.mock.calls[0]![0];
    expect(urls.filter((u: string) => u.endsWith('/blog/new-post'))).toHaveLength(5);
  });

  it('leaves the blog cache alone on days nothing is published', async () => {
    mocks.results = [[], [{ slug: 'fins-x' }]];
    await GET(req());
    expect(mocks.invalidateStorefrontBlog).not.toHaveBeenCalled();
    expect(mocks.submitToIndexNow.mock.calls[0]![0].some((u: string) => u.endsWith('/produk/fins-x'))).toBe(true);
  });

  it('rejects a wrong secret when CRON_SECRET is set', async () => {
    process.env.CRON_SECRET = 's3cret';
    expect((await GET(req('Bearer nope'))).status).toBe(401);
    mocks.results = [[], []];
    expect((await GET(req('Bearer s3cret'))).status).toBe(200);
  });
});
