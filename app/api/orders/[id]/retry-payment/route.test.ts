import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  findOrder: vi.fn(),
  cancellations: vi.fn(),
  getCustomerIdByUserId: vi.fn(),
  createPayment: vi.fn(),
}));

vi.mock('@/lib/auth/session', () => ({ getSession: mocks.getSession }));
vi.mock('@/lib/queries/profile', () => ({ getCustomerIdByUserId: mocks.getCustomerIdByUserId }));
vi.mock('@/app/api/payments/create/route', () => ({ POST: mocks.createPayment }));
vi.mock('@/lib/db', () => ({
  orders: { id: 'id' },
  orderStatusHistory: { orderId: 'orderId', status: 'status', changedBy: 'changedBy' },
  db: {
    query: { orders: { findFirst: mocks.findOrder } },
    select: () => ({ from: () => ({ where: mocks.cancellations }) }),
  },
}));

import { POST } from './route';

const call = () =>
  POST(new NextRequest('http://localhost/api/orders/o1/retry-payment', { method: 'POST' }), {
    params: Promise.resolve({ id: 'o1' }),
  });

const expiredOrder = {
  id: 'o1',
  customerId: 'c1',
  status: 'cancelled',
  idempotencyKey: 'sess-1',
  createdAt: new Date(),
  payments: [{ status: 'expired', provider: 'midtrans' }],
};

describe('POST /api/orders/[id]/retry-payment', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getSession.mockResolvedValue({ userId: 'u1' });
    mocks.getCustomerIdByUserId.mockResolvedValue('c1');
    mocks.findOrder.mockResolvedValue(expiredOrder);
    mocks.cancellations.mockResolvedValue([{ changedBy: null }]);
    mocks.createPayment.mockResolvedValue(Response.json({ data: { redirectUrl: 'https://snap' } }));
  });

  it('requires login', async () => {
    mocks.getSession.mockResolvedValue(null);
    expect((await call()).status).toBe(401);
  });

  it("refuses someone else's order", async () => {
    mocks.getCustomerIdByUserId.mockResolvedValue('other');
    expect((await call()).status).toBe(404);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('refuses an order cancelled by an admin', async () => {
    mocks.cancellations.mockResolvedValue([{ changedBy: 'admin-1' }]);
    expect((await call()).status).toBe(400);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('forwards an expired order to the existing retry path', async () => {
    const res = await call();
    expect(res.status).toBe(200);
    const forwarded = mocks.createPayment.mock.calls[0]![0] as NextRequest;
    expect(await forwarded.json()).toEqual({ checkoutSessionId: 'sess-1', provider: 'midtrans' });
  });
});
