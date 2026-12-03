/**
 * /api/users and /api/users/[id] return customers' personal data, and the
 * proxy only guards /api/admin/*, so the routes must enforce admin themselves.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getSession = vi.fn();
vi.mock('@/lib/auth/session', () => ({ getSession: () => getSession() }));
vi.mock('@/lib/db', () => ({
  db: new Proxy({}, { get: () => { throw new Error('DB must not be touched without admin'); } }),
  users: {},
  orders: {},
}));

import { GET as listUsers } from './route';
import { GET as getUser } from './[id]/route';

const params = { params: Promise.resolve({ id: 'u1' }) };

beforeEach(() => getSession.mockReset());

describe.each([
  ['GET /api/users', () => listUsers(new Request('http://x/api/users') as never)],
  ['GET /api/users/[id]', () => getUser(new Request('http://x/api/users/u1'), params)],
])('%s', (_name, call) => {
  it('rejects anonymous requests', async () => {
    getSession.mockResolvedValue(null);
    expect((await call()).status).toBe(403);
  });

  it('rejects customers', async () => {
    getSession.mockResolvedValue({ userId: 'c', role: 'customer' });
    expect((await call()).status).toBe(403);
  });
});
