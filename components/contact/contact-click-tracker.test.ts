import { describe, expect, it } from 'vitest';
import { contactChannel } from './contact-click-tracker';

describe('contactChannel', () => {
  it('recognises contact links', () => {
    expect(contactChannel('https://wa.me/628174722020?text=Halo')).toBe('whatsapp');
    expect(contactChannel('https://api.whatsapp.com/send?phone=62817')).toBe('whatsapp');
    expect(contactChannel('https://www.instagram.com/arneshdive')).toBe('instagram');
    expect(contactChannel('https://www.instagram.com/p/DZhCEvySGyy/')).toBe('instagram');
    expect(contactChannel('mailto:support@arneshdive.com')).toBe('email');
    expect(contactChannel('tel:+628174722020')).toBe('phone');
    expect(contactChannel('https://www.tiktok.com/@arnesh')).toBe('tiktok');
    expect(contactChannel('https://shopee.co.id/haeste_diveshop')).toBe('shopee');
    expect(contactChannel('https://www.tokopedia.com/haeste-diveshop')).toBe('tokopedia');
  });

  it('ignores everything else', () => {
    expect(contactChannel('/produk/arnesh-orca-mask')).toBeNull();
    expect(contactChannel('https://arneshdiveshop.com/kontak')).toBeNull();
    expect(contactChannel('https://evil.com/wa.me')).toBeNull();
    expect(contactChannel('')).toBeNull();
  });
});
