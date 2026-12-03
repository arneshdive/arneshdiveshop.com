import { describe, expect, it } from 'vitest';
import { formatMonthRanges, groupMonthRuns } from './format';

describe('groupMonthRuns', () => {
  it('groups consecutive months', () => {
    expect(groupMonthRuns([4, 5, 6, 9])).toEqual([[4, 6], [9, 9]]);
  });

  it('keeps a run that wraps across the new year together', () => {
    expect(groupMonthRuns([1, 2, 10, 11, 12])).toEqual([[10, 2]]);
  });

  it('returns null for year-round', () => {
    expect(groupMonthRuns([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBeNull();
  });
});

describe('formatMonthRanges', () => {
  it('formats month names in the page locale', () => {
    expect(formatMonthRanges([4, 5, 6, 7, 8, 9, 10, 11], 'en', 'Year-round')).toBe('Apr–Nov');
    expect(formatMonthRanges([8], 'id', 'Sepanjang tahun')).toBe('Agu');
  });

  it('uses the year-round label for all 12 months', () => {
    expect(formatMonthRanges([...Array(12).keys()].map((i) => i + 1), 'id', 'Sepanjang tahun')).toBe(
      'Sepanjang tahun',
    );
  });
});
