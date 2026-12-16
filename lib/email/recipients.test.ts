import { describe, expect, it } from 'vitest';
import { parseEmailList } from './recipients';

describe('parseEmailList', () => {
  it('splits on commas, semicolons and newlines, lowercases and dedupes', () => {
    expect(parseEmailList('A@x.com, b@x.com;\na@x.com')).toEqual({ emails: ['a@x.com', 'b@x.com'], invalid: [] });
  });
  it('reports malformed entries', () => {
    expect(parseEmailList('ok@x.com, nope, @x.com')).toEqual({ emails: ['ok@x.com'], invalid: ['nope', '@x.com'] });
  });
  it('treats empty input as no recipients', () => {
    expect(parseEmailList('  ')).toEqual({ emails: [], invalid: [] });
    expect(parseEmailList(null)).toEqual({ emails: [], invalid: [] });
  });
});
