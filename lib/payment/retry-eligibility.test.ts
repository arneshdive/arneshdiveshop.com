import { describe, expect, it } from 'vitest';
import { canRetryPayment } from './retry-eligibility';

const now = new Date('2026-12-03T10:00:00Z');
const base = {
  status: 'cancelled',
  idempotencyKey: 'cs-1',
  createdAt: new Date('2026-12-02T10:00:00Z'),
  payments: [{ status: 'expired', provider: 'midtrans' }],
};

describe('canRetryPayment', () => {
  it('allows an order the payment system cancelled after expiry/failure', () => {
    expect(canRetryPayment(base, [{ changedBy: null }], now)).toBe(true);
    expect(canRetryPayment({ ...base, payments: [{ status: 'failed', provider: 'midtrans' }] }, [], now)).toBe(true);
  });
  it('refuses orders cancelled by an admin or the customer', () => {
    expect(canRetryPayment(base, [{ changedBy: 'admin-1' }], now)).toBe(false);
  });
  it('refuses paid, pending or still-open orders', () => {
    expect(canRetryPayment({ ...base, payments: [{ status: 'paid', provider: 'midtrans' }] }, [], now)).toBe(false);
    expect(canRetryPayment({ ...base, status: 'pending_payment' }, [], now)).toBe(false);
  });
  it('refuses after the retry window', () => {
    expect(canRetryPayment({ ...base, createdAt: new Date('2026-11-20T10:00:00Z') }, [], now)).toBe(false);
  });
  it('refuses orders without a checkout session to retry from', () => {
    expect(canRetryPayment({ ...base, idempotencyKey: null }, [], now)).toBe(false);
  });
});
