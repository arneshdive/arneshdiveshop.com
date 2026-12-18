import { describe, expect, it } from 'vitest';
import { autoDeliveryDays, decideAutoDelivery } from './auto-delivery';
import type { TrackingSnapshot } from '@/lib/shipping/tracking-types';

const now = new Date('2026-12-20T00:00:00Z');
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
const run = (over: Partial<Parameters<typeof decideAutoDelivery>[0]>) =>
  decideAutoDelivery({ now, thresholdDays: 10, shippedAt: daysAgo(30), shipmentCreatedAt: null, snapshot: null, ...over });
const snap = (status: TrackingSnapshot['status'], events: TrackingSnapshot['events'] = []): TrackingSnapshot => ({ status, events });

describe('decideAutoDelivery', () => {
  it('closes as tracking when the courier says delivered, however recent', () => {
    expect(run({ shippedAt: daysAgo(1), snapshot: snap('delivered') })).toEqual({ action: 'tracking' });
  });

  it('never auto-closes returned or problem parcels, even long overdue', () => {
    expect(run({ snapshot: snap('returned') })).toEqual({ action: 'review', reason: 'returned' });
    expect(run({ snapshot: snap('exception') })).toEqual({ action: 'review', reason: 'exception' });
  });

  it('times out an untracked parcel once the threshold has passed', () => {
    expect(run({ shippedAt: daysAgo(10) })).toEqual({ action: 'auto_timeout' });
    expect(run({ shippedAt: daysAgo(9) })).toEqual({ action: 'wait' });
  });

  it('leaves orders with no shipped date alone', () => {
    expect(run({ shippedAt: null })).toEqual({ action: 'wait' });
  });

  it('restarts the clock when the resi was assigned later', () => {
    expect(run({ shippedAt: daysAgo(30), shipmentCreatedAt: daysAgo(2) })).toEqual({ action: 'wait' });
  });

  it('counts from the last courier scan (WIB)', () => {
    const recent = snap('inTransit', [{ kind: 'arrived', city: 'Surabaya', date: '2026-12-15', time: '08:00', }]);
    expect(run({ snapshot: recent })).toEqual({ action: 'wait' });
    const old = snap('inTransit', [{ kind: 'arrived', city: 'Surabaya', date: '2026-12-01', time: '08:00:30' }]);
    expect(run({ snapshot: old })).toEqual({ action: 'auto_timeout' });
  });

  it('copes with scans that have no date', () => {
    expect(run({ snapshot: snap('inTransit', [{ kind: 'scan', city: null, date: null, time: null }]) })).toEqual({ action: 'auto_timeout' });
  });
});

describe('autoDeliveryDays', () => {
  it('defaults to 10 and ignores nonsense', () => {
    expect(autoDeliveryDays(undefined)).toBe(10);
    expect(autoDeliveryDays('abc')).toBe(10);
    expect(autoDeliveryDays('1')).toBe(10);
    expect(autoDeliveryDays('999')).toBe(10);
    expect(autoDeliveryDays('14')).toBe(14);
  });
});
