import { describe, expect, it } from 'vitest';
import { estimateWeight, isValidBodyWeight } from './weight';

describe('estimateWeight', () => {
  it('follows ~1 kg per mm for a 70 kg diver in the sea', () => {
    expect(estimateWeight({ bodyKg: 70, suitMm: 3, water: 'sea', discipline: 'depth' })).toMatchObject({
      lowKg: 2,
      highKg: 3,
    });
    expect(estimateWeight({ bodyKg: 70, suitMm: 5, water: 'sea', discipline: 'depth' })).toMatchObject({
      lowKg: 4,
      highKg: 5,
    });
  });

  it('scales with body size but caps the effect', () => {
    const big = estimateWeight({ bodyKg: 140, suitMm: 5, water: 'sea', discipline: 'depth' });
    expect(big.sizeFactor).toBe(1.3);
    expect(big.highKg).toBe(6.5);
    const small = estimateWeight({ bodyKg: 40, suitMm: 5, water: 'sea', discipline: 'depth' });
    expect(small.sizeFactor).toBe(0.8);
    expect(small.highKg).toBe(4);
  });

  it('needs less lead in fresh water (−2.5% of body weight)', () => {
    const r = estimateWeight({ bodyKg: 80, suitMm: 3, water: 'fresh', discipline: 'pool' });
    expect(r.freshWaterAdjustmentKg).toBeCloseTo(2);
    // 3 × 80/70 − 2 = 1.43 → 1.0
    expect(r.highKg).toBe(1);
    expect(r.lowKg).toBe(0);
  });

  it('halves the estimate for snorkeling and starts from zero', () => {
    const r = estimateWeight({ bodyKg: 70, suitMm: 3, water: 'sea', discipline: 'snorkeling' });
    expect(r).toMatchObject({ lowKg: 0, highKg: 1.5 });
  });

  it('suggests up to 1 kg without a wetsuit in the sea', () => {
    expect(estimateWeight({ bodyKg: 70, suitMm: 0, water: 'sea', discipline: 'depth' })).toMatchObject({
      lowKg: 0,
      highKg: 1,
    });
    expect(estimateWeight({ bodyKg: 70, suitMm: 0, water: 'fresh', discipline: 'depth' })).toMatchObject({
      lowKg: 0,
      highKg: 0,
    });
  });

  it('always rounds down to 0.5 kg and never goes negative', () => {
    for (const suitMm of [0, 1.5, 2, 3, 5, 7] as const) {
      for (let bodyKg = 35; bodyKg <= 160; bodyKg += 5) {
        for (const water of ['sea', 'fresh'] as const) {
          const r = estimateWeight({ bodyKg, suitMm, water, discipline: 'depth' });
          expect(r.lowKg).toBeGreaterThanOrEqual(0);
          expect(r.highKg).toBeGreaterThanOrEqual(r.lowKg);
          expect(r.highKg).toBeLessThanOrEqual(r.rawKg);
          expect((r.highKg * 2) % 1).toBe(0);
        }
      }
    }
  });
});

describe('isValidBodyWeight', () => {
  it('accepts adult range only', () => {
    expect(isValidBodyWeight(34)).toBe(false);
    expect(isValidBodyWeight(70)).toBe(true);
    expect(isValidBodyWeight(161)).toBe(false);
  });
});
