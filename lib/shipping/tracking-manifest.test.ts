import { describe, expect, it } from 'vitest';
import { parseTrackingManifest } from './tracking-manifest';

const events = [
  { manifest_code: 'R1', manifest_description: 'Shipment received', city_name: 'Jakarta', manifest_date: '2026-12-01', manifest_time: '08:10:00' },
  { manifest_code: 'OFD', manifest_description: 'With delivery courier', city_name: 'Denpasar', manifest_date: '2026-12-03', manifest_time: '07:25:00' },
];

function manifest(overrides: { delivered?: boolean; status?: string; manifest?: unknown[] } = {}) {
  return {
    meta: { code: 200 },
    data: {
      delivered: overrides.delivered ?? false,
      summary: { courier_code: 'JNE', waybill_number: '00123', status: overrides.status ?? 'ON PROCESS', receiver_name: 'Private name' },
      manifest: overrides.manifest ?? [events[0], events[1], events[0]],
    },
  };
}

describe('parseTrackingManifest', () => {
  it('sorts and deduplicates scan events without exposing recipient fields', () => {
    expect(parseTrackingManifest(manifest(), 'jne', '00123')).toEqual({
      status: 'outForDelivery',
      events: [
        { kind: 'outForDelivery', date: '2026-12-03', time: '07:25:00', city: 'Denpasar' },
        { kind: 'pickedUp', date: '2026-12-01', time: '08:10:00', city: 'Jakarta' },
      ],
    });
  });

  it('rejects a payload for any other courier or waybill and preserves leading zeros', () => {
    expect(parseTrackingManifest(manifest(), 'jnt', '00123')).toBe('unavailable');
    expect(parseTrackingManifest(manifest(), 'jne', '123')).toBe('unavailable');
  });

  it('distinguishes an unavailable scan from delivery exceptions and completion', () => {
    expect(parseTrackingManifest({ meta: { code: 404 }, data: null }, 'jne', '00123')).toBe('pending');
    expect(parseTrackingManifest(manifest({ status: 'UNDELIVERED', manifest: [] }), 'jne', '00123'))
      .toMatchObject({ status: 'exception' });
    expect(parseTrackingManifest(manifest({ status: 'RETURN TO SHIPPER', manifest: [] }), 'jne', '00123'))
      .toMatchObject({ status: 'exception' });
    expect(parseTrackingManifest(manifest({ delivered: true, manifest: [] }), 'jne', '00123'))
      .toMatchObject({ status: 'delivered' });
  });
});
