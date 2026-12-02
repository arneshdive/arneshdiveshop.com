import crypto from 'crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  getMidtransProvider,
  parseMidtransNotification,
  parseMidtransTime,
} from './midtrans';
import {
  currentAttempt,
  currentMidtransOrderId,
  decideSync,
  isAllowedPaymentTransition,
  midtransOrderIdFor,
  nextOrderStatus,
  orderIdFromMidtransOrderId,
  paymentDeadline,
  DEADLINE_GRACE_MS,
} from './midtrans-outcome';

const SERVER_KEY = 'SB-Mid-server-test-key';
const ORDER_ID = '3f2b8c1e-9d4a-4f6b-8e2a-1c5d7e9f0a1b';

beforeAll(() => {
  process.env.MIDTRANS_SERVER_KEY = SERVER_KEY;
});

function sign(orderId: string, statusCode: string, grossAmount: string) {
  return crypto.createHash('sha512').update(`${orderId}${statusCode}${grossAmount}${SERVER_KEY}`).digest('hex');
}

// A real-shaped Midtrans HTTP notification (snake_case, as Midtrans sends it).
function notification(overrides: Record<string, string> = {}) {
  const base = {
    transaction_time: '2026-12-02 10:15:00',
    transaction_status: 'settlement',
    transaction_id: 'abc-123',
    status_code: '200',
    payment_type: 'bank_transfer',
    order_id: ORDER_ID,
    gross_amount: '150000.00',
    fraud_status: 'accept',
    ...overrides,
  };
  return { ...base, signature_key: overrides.signature_key ?? sign(base.order_id, base.status_code, base.gross_amount) };
}

describe('parseMidtransNotification', () => {
  it('maps Midtrans snake_case fields', () => {
    const p = parseMidtransNotification(notification());
    expect(p).toMatchObject({
      orderId: ORDER_ID,
      transactionStatus: 'settlement',
      statusCode: '200',
      grossAmount: '150000.00',
      paymentType: 'bank_transfer',
    });
  });

  it('rejects bodies missing required fields (e.g. old camelCase assumption)', () => {
    expect(parseMidtransNotification({ orderId: ORDER_ID, transactionStatus: 'settlement' })).toBeNull();
    expect(parseMidtransNotification(null)).toBeNull();
  });
});

describe('verifyWebhookSignature', () => {
  it('accepts a correctly signed notification', () => {
    const p = parseMidtransNotification(notification())!;
    expect(getMidtransProvider().verifyWebhookSignature(p)).toBe(true);
  });

  it('uses the status_code Midtrans sent (expire = 407, not guessed 202)', () => {
    const p = parseMidtransNotification(notification({ transaction_status: 'expire', status_code: '407' }))!;
    expect(getMidtransProvider().verifyWebhookSignature(p)).toBe(true);
  });

  it('accepts the separate Signature Secret Key, including a previous one during rotation', async () => {
    const original = { ...process.env };
    process.env.MIDTRANS_SIGNATURE_KEY = 'sig-new';
    process.env.MIDTRANS_SIGNATURE_KEY_PREVIOUS = 'sig-old';
    const { vi } = await import('vitest');
    vi.resetModules();
    const fresh = (await import('./midtrans')).getMidtransProvider();
    const signWith = (k: string) =>
      crypto.createHash('sha512').update(`${ORDER_ID}200150000.00${k}`).digest('hex');
    const body = (sig: string) => parseMidtransNotification({ ...notification(), signature_key: sig })!;
    expect(fresh.verifyWebhookSignature(body(signWith('sig-new')))).toBe(true);
    expect(fresh.verifyWebhookSignature(body(signWith('sig-old')))).toBe(true);
    expect(fresh.verifyWebhookSignature(body(signWith(SERVER_KEY)))).toBe(false);
    process.env = original;
  });

  it('rejects a tampered amount or forged signature', () => {
    const forged = { ...notification(), gross_amount: '1.00' };
    expect(getMidtransProvider().verifyWebhookSignature(parseMidtransNotification(forged)!)).toBe(false);
    expect(
      getMidtransProvider().verifyWebhookSignature(parseMidtransNotification(notification({ signature_key: 'nope' }))!)
    ).toBe(false);
  });
});

describe('order id per attempt', () => {
  it('keeps the bare id for attempt 1 and suffixes retries', () => {
    expect(midtransOrderIdFor(ORDER_ID, 1)).toBe(ORDER_ID);
    expect(midtransOrderIdFor(ORDER_ID, 3)).toBe(`${ORDER_ID}_r3`);
    expect(orderIdFromMidtransOrderId(`${ORDER_ID}_r3`)).toBe(ORDER_ID);
    expect(orderIdFromMidtransOrderId(ORDER_ID)).toBe(ORDER_ID);
    expect(midtransOrderIdFor(ORDER_ID, 99).length).toBeLessThanOrEqual(50);
  });

  it('reads current attempt from metadata, defaulting for legacy rows', () => {
    expect(currentAttempt(null)).toBe(1);
    expect(currentAttempt({ attempt: 2 })).toBe(2);
    expect(currentMidtransOrderId(ORDER_ID, {})).toBe(ORDER_ID);
    expect(currentMidtransOrderId(ORDER_ID, { midtransOrderId: `${ORDER_ID}_r2` })).toBe(`${ORDER_ID}_r2`);
  });
});

describe('parseMidtransTime', () => {
  it('treats Midtrans times as WIB (UTC+7)', () => {
    expect(parseMidtransTime('2026-12-02 10:15:00')?.toISOString()).toBe('2026-12-02T03:15:00.000Z');
    expect(parseMidtransTime('')).toBeNull();
  });
});

describe('decideSync', () => {
  const now = new Date('2026-12-02T12:00:00Z');
  const future = new Date('2026-12-03T00:00:00Z');
  const past = new Date(now.getTime() - DEADLINE_GRACE_MS - 1000);
  const base = { isCurrent: true, amountCents: 15_000_000, now };

  it('applies a matching settlement', () => {
    expect(decideSync({ ...base, mapped: 'paid', grossAmount: '150000.00', deadline: future }))
      .toEqual({ kind: 'apply', status: 'paid', reason: 'midtrans' });
  });

  it('refuses to mark paid when the amount does not match', () => {
    expect(decideSync({ ...base, mapped: 'paid', grossAmount: '1000.00', deadline: future }).kind).toBe('ignore');
  });

  it('expires an order Midtrans never saw once the deadline has passed', () => {
    expect(decideSync({ ...base, mapped: null, deadline: past }))
      .toEqual({ kind: 'apply', status: 'expired', reason: 'deadline' });
    expect(decideSync({ ...base, mapped: null, deadline: future }).kind).toBe('ignore');
  });

  it('ignores non-payment outcomes of an old attempt but honours late payments', () => {
    expect(decideSync({ ...base, isCurrent: false, mapped: 'expired', deadline: future }).kind).toBe('ignore');
    expect(decideSync({ ...base, isCurrent: false, mapped: 'paid', grossAmount: '150000', deadline: future }).kind).toBe('apply');
  });
});

describe('transitions', () => {
  it('never moves a paid payment back to pending/expired', () => {
    expect(isAllowedPaymentTransition('paid', 'pending')).toBe(false);
    expect(isAllowedPaymentTransition('paid', 'expired')).toBe(false);
    expect(isAllowedPaymentTransition('pending', 'paid')).toBe(true);
    expect(isAllowedPaymentTransition('expired', 'paid')).toBe(true);
  });

  it('moves the order with the payment', () => {
    expect(nextOrderStatus('pending_payment', 'paid')).toBe('processing');
    expect(nextOrderStatus('pending_payment', 'expired')).toBe('cancelled');
    expect(nextOrderStatus('shipped', 'expired')).toBeNull();
    expect(nextOrderStatus('cancelled', 'paid')).toBe('processing');
  });

  it('falls back to createdAt + 24h for legacy rows without a deadline', () => {
    const createdAt = new Date('2026-12-01T00:00:00Z');
    expect(paymentDeadline({ expiredAt: null, createdAt }).toISOString()).toBe('2026-12-02T00:00:00.000Z');
  });
});
