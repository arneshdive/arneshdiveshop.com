/**
 * The wishlist API: hearts on every product page ask GET without a session,
 * so guests must get a calm empty answer; writes must require a session and
 * only ever touch the caller's own rows.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const getSession = vi.fn();
vi.mock('@/lib/auth/session', () => ({ getSession: () => getSession() }));

const queries = vi.hoisted(() => ({
  getWishlistProductIds: vi.fn(),
  getWishlistProducts: vi.fn(),
  addToWishlist: vi.fn(),
  removeFromWishlist: vi.fn(),
}));
vi.mock('@/lib/queries/wishlist', () => queries);

import { GET, POST } from './route';
import { DELETE } from './[productId]/route';

const get = (query = '') => GET(new NextRequest(`http://x/api/wishlist${query}`));
const post = (body: unknown) =>
  POST(new NextRequest('http://x/api/wishlist', { method: 'POST', body: JSON.stringify(body) }));
const del = (productId: string) =>
  DELETE(new Request(`http://x/api/wishlist/${productId}`), { params: Promise.resolve({ productId }) });

beforeEach(() => {
  getSession.mockReset();
  Object.values(queries).forEach((fn) => fn.mockReset());
});

describe('guests', () => {
  beforeEach(() => getSession.mockResolvedValue(null));

  it('GET answers 200 with signedIn:false and no ids', async () => {
    const res = await get();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ signedIn: false, productIds: [] });
    expect(queries.getWishlistProductIds).not.toHaveBeenCalled();
  });

  it('GET ?include=products is 401', async () => {
    expect((await get('?include=products')).status).toBe(401);
  });

  it('POST and DELETE are 401 and write nothing', async () => {
    expect((await post({ productId: 'p1' })).status).toBe(401);
    expect((await del('p1')).status).toBe(401);
    expect(queries.addToWishlist).not.toHaveBeenCalled();
    expect(queries.removeFromWishlist).not.toHaveBeenCalled();
  });
});

describe('signed in', () => {
  beforeEach(() => getSession.mockResolvedValue({ userId: 'u1', role: 'customer' }));

  it('GET returns the caller’s ids', async () => {
    queries.getWishlistProductIds.mockResolvedValue(['p2', 'p1']);
    const res = await get();
    expect(await res.json()).toEqual({ signedIn: true, productIds: ['p2', 'p1'] });
    expect(queries.getWishlistProductIds).toHaveBeenCalledWith('u1');
  });

  it('POST saves for the caller', async () => {
    queries.addToWishlist.mockResolvedValue(true);
    expect((await post({ productId: 'p1' })).status).toBe(200);
    expect(queries.addToWishlist).toHaveBeenCalledWith('u1', 'p1');
  });

  it('POST is 404 for a product that does not exist', async () => {
    queries.addToWishlist.mockResolvedValue(false);
    expect((await post({ productId: 'nope' })).status).toBe(404);
  });

  it('POST rejects a malformed body', async () => {
    expect((await post({})).status).toBe(400);
    expect(queries.addToWishlist).not.toHaveBeenCalled();
  });

  it('DELETE removes for the caller', async () => {
    expect((await del('p1')).status).toBe(200);
    expect(queries.removeFromWishlist).toHaveBeenCalledWith('u1', 'p1');
  });
});
