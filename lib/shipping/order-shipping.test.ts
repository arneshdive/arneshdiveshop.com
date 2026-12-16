import { describe, expect, it } from 'vitest';
import { formatWeight, getOrderShipping, shippingTitle } from './order-shipping';

const items = [
  { name: 'Masker', quantity: 1, weightGrams: 350 },
  { name: 'Fin', quantity: 1, weightGrams: 1200 },
  { name: 'Snorkel', quantity: 2, weightGrams: 300 },
];

describe('getOrderShipping', () => {
  it('reads the snapshot and sums every unit', () => {
    const info = getOrderShipping({
      shippingMethod: 'jne-reg', shippingWeightGrams: 2150, shippingService: 'REG', shippingServiceName: 'Reguler', shippingEtd: '1-2 hari', items,
    });
    expect(info).toMatchObject({ courierName: 'JNE', service: 'REG', serviceName: 'Reguler', etd: '1-2 hari', totalGrams: 2150, billableKg: 3, weightIsEstimate: false });
    expect(info.lines.map((l) => l.totalGrams)).toEqual([350, 1200, 600]);
  });

  it('works out a legacy order from the catalog and flags the weight as an estimate', () => {
    const info = getOrderShipping({
      shippingMethod: 'jne-reg',
      items: [{ name: 'Masker', quantity: 2, product: { weightGrams: 300 } }, { name: 'Tanpa berat', quantity: 1, product: { weightGrams: null } }],
    });
    expect(info).toMatchObject({ courierName: 'JNE', service: 'REG', totalGrams: 1100, weightIsEstimate: true });
    expect(info.serviceName).toBe('Reguler');
    expect(info.etd).toBeNull();
  });

  it('survives an order without a shipping method', () => {
    const info = getOrderShipping({ shippingMethod: null, items });
    expect(info.courierName).toBeNull();
    expect(info.service).toBeNull();
    expect(shippingTitle(info)).toBeNull();
  });

  it('names international carriers by their code', () => {
    const info = getOrderShipping({ shippingMethod: 'fedex-international_priority', shippingServiceName: 'FedEx International Priority', shippingWeightGrams: 800, items });
    expect(info.courierName).toBe('FEDEX');
    expect(shippingTitle(info)).toBe('FEDEX FedEx International Priority');
  });

  it('is an estimate when only some items carry a snapshot', () => {
    const info = getOrderShipping({ shippingMethod: 'jnt-ez', shippingWeightGrams: 500, items: [{ name: 'A', quantity: 1, weightGrams: 500 }, { name: 'B', quantity: 1 }] });
    expect(info.weightIsEstimate).toBe(true);
  });
});

describe('formatWeight', () => {
  it('keeps grams under a kilo and switches to kg after', () => {
    expect(formatWeight(350)).toBe('350 g');
    expect(formatWeight(1850)).toBe('1,85 kg');
    expect(formatWeight(2000)).toBe('2 kg');
    expect(formatWeight(1850, 'en-US')).toBe('1.85 kg');
  });
});
