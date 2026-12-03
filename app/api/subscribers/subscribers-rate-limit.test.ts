/**
 * Every signup must count toward the per-IP limit; previously only requests
 * that were already blocked were recorded, so the limit never kicked in.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const recordFailedAttempt = vi.fn();
const findFirst = vi.fn();
const insertValues = vi.fn();

vi.mock('@/lib/auth/rate-limit', () => ({ recordFailedAttempt: (k: string) => recordFailedAttempt(k) }));
vi.mock('next-intl/server', () => ({ getTranslations: async () => (key: string) => key }));
vi.mock('@/lib/db', () => ({
  db: {
    query: { subscribers: { findFirst: () => findFirst() } },
    insert: () => ({ values: (v: unknown) => insertValues(v) }),
  },
  subscribers: {},
}));

import { POST } from './route';

const subscribe = () =>
  POST(new NextRequest('http://x/api/subscribers', {
    method: 'POST',
    body: JSON.stringify({ email: 'a@b.co' }),
    headers: { 'x-forwarded-for': '1.2.3.4' },
  }));

beforeEach(() => {
  recordFailedAttempt.mockReset();
  findFirst.mockReset().mockResolvedValue(undefined);
  insertValues.mockReset().mockResolvedValue(undefined);
});

describe('POST /api/subscribers', () => {
  it('counts a normal signup against the IP limit', async () => {
    recordFailedAttempt.mockResolvedValue({ allowed: true, remaining: 4, resetIn: 900 });
    expect((await subscribe()).status).toBe(201);
    expect(recordFailedAttempt).toHaveBeenCalledWith('subscribe:1.2.3.4');
  });

  it('blocks once the limit is reached, without writing', async () => {
    recordFailedAttempt.mockResolvedValue({ allowed: false, remaining: 0, resetIn: 900 });
    expect((await subscribe()).status).toBe(429);
    expect(insertValues).not.toHaveBeenCalled();
  });
});
