import { describe, expect, it } from 'vitest';
import { PRODUCTION_URL, resolveSiteUrl } from './site-url';

describe('resolveSiteUrl', () => {
  it('never falls back to localhost in a production build', () => {
    expect(resolveSiteUrl({ NODE_ENV: 'production' })).toBe(PRODUCTION_URL);
    expect(resolveSiteUrl({ NODE_ENV: 'production', NEXT_PUBLIC_APP_URL: '  ' })).toBe(PRODUCTION_URL);
  });
  it('honours an explicit URL and strips the trailing slash', () => {
    expect(resolveSiteUrl({ NODE_ENV: 'production', NEXT_PUBLIC_APP_URL: 'https://x.test/' })).toBe('https://x.test');
  });
  it('uses localhost in dev', () => {
    expect(resolveSiteUrl({ NODE_ENV: 'development' })).toBe('http://localhost:3000');
  });
});
