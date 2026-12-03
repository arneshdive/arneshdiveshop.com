import { describe, expect, it } from 'vitest';
import { footSize, isValidFootLength, wetsuitSize } from './sizing';

describe('footSize', () => {
  it('converts foot length to EU size with 1.5 cm allowance', () => {
    const r = footSize(26); // 1.5 × 27.5 = 41.25
    expect(r.euExact).toBeCloseTo(41.25);
    expect(r.eu).toBe(41);
    expect(r.pocketRange).toEqual([40, 41]);
    expect(r.mondopoint).toBe(26);
    expect(r.between).toBe(false);
  });

  it('pairs even sizes with the next odd size', () => {
    expect(footSize(27).pocketRange).toEqual([42, 43]); // 42.75 → 43
    expect(footSize(24.5).pocketRange).toEqual([38, 39]); // 39
  });

  it('flags feet on the edge of a pocket range', () => {
    // 1.5 × (26.1 + 1.5) = 41.4 — close to the 42/43 pair
    expect(footSize(26.1).between).toBe(true);
  });

  it('validates the input range', () => {
    expect(isValidFootLength(19)).toBe(false);
    expect(isValidFootLength(26)).toBe(true);
    expect(isValidFootLength(34)).toBe(false);
  });
});

describe('wetsuitSize', () => {
  it('agrees when height and weight point to the same size', () => {
    expect(wetsuitSize('male', 172, 68)).toMatchObject({ byHeight: 'M', byWeight: 'M', range: ['M', 'M'] });
    expect(wetsuitSize('female', 158, 51)).toMatchObject({ range: ['S', 'S'] });
  });

  it('returns a range when height and weight disagree', () => {
    const r = wetsuitSize('male', 172, 87);
    expect(r.byHeight).toBe('M');
    expect(r.byWeight).toBe('XL');
    expect(r.range).toEqual(['M', 'XL']);
  });

  it('flags bodies outside the chart', () => {
    expect(wetsuitSize('male', 200, 120).outsideChart).toBe(true);
    expect(wetsuitSize('male', 175, 70).outsideChart).toBe(false);
  });
});
