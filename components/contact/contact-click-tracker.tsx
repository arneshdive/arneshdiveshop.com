'use client';

import { useEffect } from 'react';
import { track } from '@/lib/analytics/track';

export type ContactChannel = 'whatsapp' | 'instagram' | 'email' | 'phone' | 'tiktok' | 'facebook' | 'shopee' | 'tokopedia';

/** Which contact channel a link opens, or null if it isn't a contact link. */
export function contactChannel(href: string): ContactChannel | null {
  const h = href.toLowerCase();
  if (h.startsWith('mailto:')) return 'email';
  if (h.startsWith('tel:')) return 'phone';
  let host: string;
  try {
    host = new URL(h).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
  if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com') return 'whatsapp';
  if (host === 'instagram.com' || host === 'l.instagram.com') return 'instagram';
  if (host === 'tiktok.com') return 'tiktok';
  if (host === 'facebook.com' || host === 'm.facebook.com' || host === 'fb.com') return 'facebook';
  // Marketplaces: visits the site sends to the shop's Shopee/Tokopedia stores
  if (host === 'shopee.co.id' || host === 'shope.ee') return 'shopee';
  if (host === 'tokopedia.com' || host === 'tk.tokopedia.com' || host === 'tokopedia.link') return 'tokopedia';
  return null;
}

/**
 * Sends a `contact_click` event for every click on a WhatsApp, Instagram,
 * TikTok, Facebook, Shopee, Tokopedia, email or phone link anywhere on the storefront, footer included, so new and
 * existing links are counted without each one wiring up its own tracking.
 *
 * A link can say where it sits with `data-contact-location` (and the product
 * it's about with `data-contact-product`); otherwise links inside <footer>
 * count as "footer" and everything else as "page". Shown in Admin → Analitik.
 */
export function ContactClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const link = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link) return;
      const channel = contactChannel(link.getAttribute('href') ?? '');
      if (!channel) return;
      const tagged = link.closest('[data-contact-location]') as HTMLElement | null;
      const location = tagged?.dataset.contactLocation ?? (link.closest('footer') ? 'footer' : 'page');
      const product = (link.closest('[data-contact-product]') as HTMLElement | null)?.dataset.contactProduct;
      track('contact_click', { channel, location, ...(product ? { product } : {}) });
    };
    // Capture phase: still counted if a handler further down stops propagation.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
