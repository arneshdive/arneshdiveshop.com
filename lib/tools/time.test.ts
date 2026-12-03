import { describe, expect, it } from 'vitest';
import { formatDuration, parseDuration } from './time';

describe('parseDuration', () => {
  it.each([
    ['3:30', 210],
    ['03:05', 185],
    ['3.30', 210],
    ['210', 210],
    ['3m30s', 210],
    ['3 min', 180],
    ['45s', 45],
    [' 2:00 ', 120],
  ])('parses %s', (input, expected) => {
    expect(parseDuration(input)).toBe(expected);
  });

  it.each(['', 'abc', '3:75', '1:2:3'])('rejects %s', (input) => {
    expect(parseDuration(input)).toBeNull();
  });
});

describe('formatDuration', () => {
  it('formats m:ss', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(600)).toBe('10:00');
    expect(formatDuration(-3)).toBe('0:00');
  });
});
