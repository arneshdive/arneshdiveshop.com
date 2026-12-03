import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { checkoutFormSchema } from '@/lib/validations/checkout';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  getCart: vi.fn(),
  createCheckoutSession: vi.fn(),
  getCheckoutSessionById: vi.fn(),
  getCheckoutSessionByGuestId: vi.fn(),
  getCheckoutSessionByUserId: vi.fn(),
  updateCheckoutSession: vi.fn(),
  deleteCheckoutSession: vi.fn(),
  updateCheckoutSessionTotals: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({ get: () => ({ value: 'guest-1' }) })),
}));
vi.mock('@/lib/auth/session', () => ({ getSession: mocks.getSession }));
vi.mock('@/lib/queries/cart', () => ({
  getCartByUserId: mocks.getCart,
  getCartByGuestId: mocks.getCart,
}));
vi.mock('@/lib/queries/checkout', () => mocks);
const findUser = vi.hoisted(() => vi.fn());
const rate = vi.hoisted(() => ({ allowed: true, record: vi.fn() }));
vi.mock('@/lib/auth/rate-limit', () => ({
  checkRateLimit: vi.fn(async () => ({ allowed: rate.allowed, remaining: 5, resetIn: 0 })),
  recordFailedAttempt: rate.record,
  getRateLimitHeaders: () => ({}),
}));
vi.mock('@/lib/db', () => ({ db: { query: { users: { findFirst: findUser } } }, users: { email: 'email' } }));
// International shipping is switched off in production for now; most tests
// keep it on so the international contract stays covered for when it returns.
const shipping = vi.hoisted(() => ({ international: true }));
vi.mock('@/lib/shipping/countries', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/shipping/countries')>();
  return {
    ...actual,
    get INTERNATIONAL_SHIPPING_ENABLED() {
      return shipping.international;
    },
  };
});

import { POST } from './route';

const domestic = {
  email: 'buyer@example.com',
  phone: '0812-3456-7890',
  fullName: 'Budi Santoso',
  address1: 'Jl. Merdeka No. 1',
  countryCode: 'ID',
  rajaongkirCityId: '501',
  rajaongkirCity: 'Denpasar',
  rajaongkirProvince: 'Bali',
  rajaongkirDistrict: 'Denpasar Selatan',
  rajaongkirPostalCode: null,
  city: 'Denpasar',
  province: 'Bali',
  postalCode: null,
};
const international = {
  ...domestic,
  countryCode: 'GB',
  phone: '+44 (20) 7946 0958',
  rajaongkirCityId: null,
  rajaongkirCity: null,
  rajaongkirProvince: null,
  rajaongkirDistrict: null,
  city: 'London',
  province: '',
  postalCode: 'SW1A 1AA',
};

function post(body: unknown) {
  return POST(new NextRequest('http://localhost/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }));
}

describe('checkout address and phone contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue(null);
    mocks.getCart.mockResolvedValue({ id: 'cart-1', items: [{ quantity: 1 }], subtotalCents: 10000 });
    mocks.getCheckoutSessionByGuestId.mockResolvedValue(null);
    mocks.createCheckoutSession.mockResolvedValue({ id: 'checkout-1' });
    mocks.getCheckoutSessionById.mockResolvedValue({ id: 'checkout-1' });
    findUser.mockResolvedValue(undefined);
    rate.allowed = true;
  });

  it('rate-limits signed-out checkouts once registered-email answers are spent', async () => {
    rate.allowed = false;
    const response = await post(domestic);
    expect(response.status).toBe(429);
    expect(mocks.createCheckoutSession).not.toHaveBeenCalled();
  });

  it('counts only registered-email answers against the limit', async () => {
    await post(domestic);
    expect(rate.record).not.toHaveBeenCalled();
    findUser.mockResolvedValue({ id: 'user-1' });
    await post(domestic);
    expect(rate.record).toHaveBeenCalledTimes(1);
  });

  it('asks a signed-out shopper to verify an already-registered email', async () => {
    findUser.mockResolvedValue({ id: 'user-1' });
    const response = await post(domestic);
    expect(response.status).toBe(409);
    expect((await response.json()).code).toBe('LOGIN_REQUIRED');
    expect(mocks.createCheckoutSession).not.toHaveBeenCalled();
  });

  it('lets a signed-in shopper through even though their email is registered', async () => {
    findUser.mockResolvedValue({ id: 'user-1' });
    mocks.getSession.mockResolvedValue({ userId: 'user-1', role: 'customer' });
    mocks.getCheckoutSessionByUserId.mockResolvedValue(null);
    expect((await post(domestic)).status).toBe(200);
  });

  it('accepts the domestic UI payload with a null generic postal code', async () => {
    expect((await post(domestic)).status).toBe(200);
    expect(mocks.createCheckoutSession).toHaveBeenCalledWith(expect.objectContaining({
      phone: '+6281234567890',
      rajaongkirCityId: '501',
      postalCode: undefined,
    }));
  });

  it('falls back to the RajaOngkir postal code when the generic field is null', async () => {
    expect((await post({ ...domestic, rajaongkirPostalCode: '80227' })).status).toBe(200);
    expect(mocks.createCheckoutSession).toHaveBeenCalledWith(expect.objectContaining({
      postalCode: '80227', rajaongkirPostalCode: '80227',
    }));
  });

  it('refuses international orders while international shipping is off', async () => {
    shipping.international = false;
    try {
      expect((await post(international)).status).toBe(400);
      expect((await post(domestic)).status).toBe(200);
    } finally {
      shipping.international = true;
    }
  });

  it('accepts a null RajaOngkir destination internationally and preserves the calling code', async () => {
    expect((await post(international)).status).toBe(200);
    expect(mocks.createCheckoutSession).toHaveBeenCalledWith(expect.objectContaining({
      phone: '+442079460958', countryCode: 'GB', country: 'United Kingdom',
      rajaongkirCityId: undefined, city: 'London', postalCode: 'SW1A 1AA',
    }));
  });

  it.each([
    { ...domestic, rajaongkirCityId: null },
    { ...international, city: null },
    { ...international, postalCode: null },
  ])('still rejects a missing country-specific destination', async (body) => {
    expect((await post(body)).status).toBe(400);
    expect(mocks.createCheckoutSession).not.toHaveBeenCalled();
  });

  it.each([
    ['ID', '0812-3456-7890', true],
    ['ID', '+44 20 7946 0958', true], // any country's number is allowed for domestic shipping
    ['GB', '+44 (20) 7946 0958', true],
    ['SG', '6123 4567', true],
    ['GB', 'not-a-phone', false],
    ['GB', '+1234567890123456', false],
  ])('client/server agree for country %s, phone %s', async (countryCode, phone, valid) => {
    const body = { ...(countryCode === 'ID' ? domestic : international), countryCode, phone };
    const client = checkoutFormSchema.safeParse({
      ...body, firstName: 'Budi', lastName: 'Santoso',
      intlCity: countryCode === 'ID' ? '' : 'London',
      intlPostalCode: countryCode === 'ID' ? '' : 'SW1A 1AA',
    });
    expect(client.success).toBe(valid);
    expect((await post(body)).status).toBe(valid ? 200 : 400);
    if (!valid) expect(mocks.createCheckoutSession).not.toHaveBeenCalled();
  });
});
