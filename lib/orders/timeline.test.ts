import { describe, expect, it } from 'vitest';
import { buildOrderTimeline, type TimelineOrder } from './timeline';

const base: TimelineOrder = { status: 'pending_payment', createdAt: '2026-12-16T02:41:00Z', updatedAt: '2026-12-16T02:41:00Z' };
const keys = (steps: ReturnType<typeof buildOrderTimeline>) => steps.map((s) => `${s.key}:${s.state}`);

describe('buildOrderTimeline', () => {
  it('waits on payment for a new order', () => {
    expect(keys(buildOrderTimeline(base, { status: 'pending' }))).toEqual([
      'created:done', 'payment:current', 'packing:upcoming', 'shipping:upcoming', 'delivered:upcoming',
    ]);
  });

  it('is packing once paid', () => {
    const steps = buildOrderTimeline({ ...base, status: 'processing' }, { status: 'paid', paidAt: '2026-12-16T02:44:00Z' });
    expect(keys(steps)).toEqual(['created:done', 'payment:done', 'packing:done', 'shipping:current', 'delivered:upcoming']);
    expect(steps[1]).toMatchObject({ detail: 'date', date: '2026-12-16T02:44:00Z' });
    expect(steps[2]!.detail).toBe('preparing');
  });

  it('shows the resi on the shipping step, or a plain note without one', () => {
    const withResi = buildOrderTimeline({ ...base, status: 'shipped', trackingNumber: 'CGK1' }, { status: 'paid' });
    expect(withResi[3]).toMatchObject({ detail: 'tracking', trackingNumber: 'CGK1' });
    const without = buildOrderTimeline({ ...base, status: 'shipped' }, { status: 'paid' });
    expect(without[3]!.detail).toBe('inTransit');
    expect(keys(without).at(-1)).toBe('delivered:current');
  });

  it('a resi alone (set while still packing) does not count as shipped', () => {
    const steps = buildOrderTimeline({ ...base, status: 'processing', trackingNumber: 'CGK1' }, { status: 'paid' });
    expect(keys(steps)).toEqual(['created:done', 'payment:done', 'packing:done', 'shipping:current', 'delivered:upcoming']);
  });

  it('completes on delivery, even with no payment row', () => {
    expect(keys(buildOrderTimeline({ ...base, status: 'delivered' }, undefined)).every((k) => k.endsWith(':done'))).toBe(true);
  });

  it.each([
    ['expired', 'paymentExpired'], ['failed', 'paymentFailed'], ['cancelled', 'paymentCancelled'],
  ] as const)('stops at a %s payment', (status, detail) => {
    const steps = buildOrderTimeline(base, { status });
    expect(keys(steps)).toEqual(['created:done', 'payment:failed']);
    expect(steps[1]!.detail).toBe(detail);
  });

  it('keeps the steps that happened, then stops at cancelled', () => {
    const steps = buildOrderTimeline({ ...base, status: 'cancelled', updatedAt: '2026-12-17T03:00:00Z' }, { status: 'paid' });
    expect(keys(steps)).toEqual(['created:done', 'payment:done', 'packing:done', 'cancelled:failed']);
    expect(steps.at(-1)!.date).toBe('2026-12-17T03:00:00Z');
  });

  it('cancelled before payment shows just created then cancelled', () => {
    expect(keys(buildOrderTimeline({ ...base, status: 'cancelled' }, undefined))).toEqual(['created:done', 'cancelled:failed']);
  });

  it('a refund before shipping does not claim the parcel arrived', () => {
    const steps = buildOrderTimeline({ ...base, status: 'refunded' }, { status: 'refunded' });
    expect(keys(steps)).toEqual(['created:done', 'payment:done', 'packing:done', 'refunded:done']);
  });

  it('a refund after delivery keeps all five steps', () => {
    const steps = buildOrderTimeline({ ...base, status: 'refunded', shippedAt: 'x', deliveredAt: 'y' }, { status: 'refunded' });
    expect(keys(steps)).toEqual(['created:done', 'payment:done', 'packing:done', 'shipping:done', 'delivered:done', 'refunded:done']);
  });

  it('a refund after shipping but before delivery stops at shipping', () => {
    const steps = buildOrderTimeline({ ...base, status: 'refunded', shippedAt: 'x', trackingNumber: 'R1' }, { status: 'refunded' });
    expect(keys(steps)).toEqual(['created:done', 'payment:done', 'packing:done', 'shipping:done', 'refunded:done']);
  });

  it('a legacy refunded order with a resi but no timestamps is treated as delivered', () => {
    const steps = buildOrderTimeline({ ...base, status: 'refunded', trackingNumber: 'R1' }, { status: 'refunded' });
    expect(keys(steps)).toEqual(['created:done', 'payment:done', 'packing:done', 'shipping:done', 'delivered:done', 'refunded:done']);
  });
});
