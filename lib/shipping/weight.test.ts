import { describe, expect, it } from 'vitest';
import { billableKg, totalWeightGrams, unitWeightGrams } from './weight';

describe('shipping weight', () => {
  it('adds every unit of every item', () => {
    expect(totalWeightGrams([
      { quantity: 1, product: { weightGrams: 350 } },
      { quantity: 1, product: { weightGrams: 1200 } },
      { quantity: 2, product: { weightGrams: 300 } },
    ])).toBe(2150);
  });
  it('falls back to 500 g for a product without a weight', () => {
    expect(unitWeightGrams({ quantity: 1, product: { weightGrams: null } })).toBe(500);
    expect(unitWeightGrams({ quantity: 1 })).toBe(500);
    expect(totalWeightGrams([{ quantity: 3, product: null }])).toBe(1500);
  });
  it('bills whole kg rounded up, never below 1', () => {
    expect(billableKg(1850)).toBe(2);
    expect(billableKg(2000)).toBe(2);
    expect(billableKg(2001)).toBe(3);
    expect(billableKg(50)).toBe(1);
    expect(billableKg(0)).toBe(1);
  });
});
