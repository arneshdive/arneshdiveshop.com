import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({
  findUser: vi.fn(),
  findCustomer: vi.fn(),
  insertReturning: vi.fn(),
  setSessionCookie: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    query: { users: { findFirst: m.findUser }, customers: { findFirst: m.findCustomer } },
    insert: vi.fn(() => ({ values: () => ({ returning: m.insertReturning }) })),
    update: vi.fn(() => ({ set: () => ({ where: () => ({ returning: m.insertReturning }) }) })),
  },
  users: { id: 'id', email: 'email' },
  customers: { id: 'id', userId: 'user_id', email: 'email' },
}));
vi.mock('@/lib/auth/session', () => ({
  createSession: vi.fn().mockResolvedValue('jwt'),
  setSessionCookie: m.setSessionCookie,
}));
vi.mock('bcryptjs', () => ({ hash: vi.fn().mockResolvedValue('hashed') }));

import { createAccountFromCheckout, LoginRequiredError } from './seamless-signup';

const checkout = { id: 'cs-1', email: 'Buyer@Example.com', phone: '+6281234567890', fullName: 'Wayan' };

describe('createAccountFromCheckout', () => {
  beforeEach(() => vi.clearAllMocks());

  it('never signs a signed-out shopper into an existing account', async () => {
    m.findUser.mockResolvedValue({ id: 'victim', role: 'customer' });
    m.findCustomer.mockResolvedValue({ id: 'victim-customer', userId: 'victim' });
    await expect(createAccountFromCheckout(checkout)).rejects.toBeInstanceOf(LoginRequiredError);
    expect(m.setSessionCookie).not.toHaveBeenCalled();
  });

  it('adopts an unlinked customer row with the same email instead of a duplicate insert', async () => {
    m.findCustomer
      .mockResolvedValueOnce(undefined) // by userId
      .mockResolvedValueOnce({ id: 'orphan', userId: null }); // by email
    m.findUser.mockResolvedValue({ id: 'user-1', email: 'buyer@example.com' });
    m.insertReturning.mockResolvedValue([]);
    await expect(createAccountFromCheckout({ ...checkout, userId: 'user-1' })).resolves.toEqual({
      userId: 'user-1', customerId: 'orphan', isNewUser: false,
    });
  });

  it('creates a customer for a signed-in user who has none yet', async () => {
    m.findCustomer.mockResolvedValue(undefined);
    m.findUser.mockResolvedValue({ id: 'user-1', email: 'buyer@example.com' });
    m.insertReturning.mockResolvedValue([{ id: 'customer-new' }]);
    await expect(createAccountFromCheckout({ ...checkout, userId: 'user-1' })).resolves.toEqual({
      userId: 'user-1', customerId: 'customer-new', isNewUser: false,
    });
  });

  it('creates and signs in a brand-new account (single name is fine)', async () => {
    m.findUser.mockResolvedValue(undefined);
    m.findCustomer.mockResolvedValue(undefined);
    m.insertReturning
      .mockResolvedValueOnce([{ id: 'new-user', role: 'customer' }])
      .mockResolvedValueOnce([{ id: 'new-customer' }]);
    await expect(createAccountFromCheckout(checkout)).resolves.toEqual({
      userId: 'new-user', customerId: 'new-customer', isNewUser: true,
    });
    expect(m.setSessionCookie).toHaveBeenCalled();
  });
});
