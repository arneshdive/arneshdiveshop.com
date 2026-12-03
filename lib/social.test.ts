import { describe, expect, it } from 'vitest';
import { normalizeChannelInput, resolveChannels } from './social';
import { siteConfig } from '@/config/site';

describe('normalizeChannelInput', () => {
  it('turns handles into links', () => {
    expect(normalizeChannelInput('instagram', '@arnesh.official')).toEqual({ value: 'https://www.instagram.com/arnesh.official' });
    expect(normalizeChannelInput('instagram', 'arnesh.official')).toEqual({ value: 'https://www.instagram.com/arnesh.official' });
    expect(normalizeChannelInput('tiktok', '@arneshdive')).toEqual({ value: 'https://www.tiktok.com/@arneshdive' });
    expect(normalizeChannelInput('shopee', 'haeste_diveshop')).toEqual({ value: 'https://shopee.co.id/haeste_diveshop' });
  });

  it('keeps links to the right site, with or without https://', () => {
    expect(normalizeChannelInput('tokopedia', 'https://www.tokopedia.com/haeste-diveshop/')).toEqual({ value: 'https://www.tokopedia.com/haeste-diveshop' });
    expect(normalizeChannelInput('shopee', 'shopee.co.id/haeste_diveshop')).toEqual({ value: 'https://shopee.co.id/haeste_diveshop' });
    expect(normalizeChannelInput('instagram', 'http://instagram.com/arnesh.official')).toEqual({ value: 'https://instagram.com/arnesh.official' });
  });

  it('refuses links to another site', () => {
    expect(normalizeChannelInput('shopee', 'https://www.tokopedia.com/haeste-diveshop')).toHaveProperty('error');
    expect(normalizeChannelInput('instagram', 'evil.com/arnesh')).toHaveProperty('error');
    expect(normalizeChannelInput('tiktok', 'not a handle!')).toHaveProperty('error');
  });

  it('treats empty as "use the default"', () => {
    expect(normalizeChannelInput('instagram', '  ')).toEqual({ value: null });
    expect(normalizeChannelInput('instagram', null)).toEqual({ value: null });
  });
});

describe('resolveChannels', () => {
  it('falls back to the defaults and hides channels without one', () => {
    const keys = resolveChannels({ instagram: '', tiktok: null }).map((c) => c.key);
    expect(keys).toEqual(['instagram', 'instagramSeller', 'shopee', 'tokopedia']);
    expect(resolveChannels({})[0]).toMatchObject({ url: siteConfig.links.instagram, handle: '@arnesh.official' });
  });

  it('prefers saved links', () => {
    const tiktok = resolveChannels({ tiktok: 'https://www.tiktok.com/@arneshdive' }).find((c) => c.key === 'tiktok');
    expect(tiktok).toMatchObject({ url: 'https://www.tiktok.com/@arneshdive', handle: '@arneshdive' });
  });
});
