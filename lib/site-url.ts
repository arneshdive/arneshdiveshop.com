/**
 * Absolute origin of the storefront, no trailing slash.
 *
 * NEXT_PUBLIC_APP_URL wins when set. It was never set on Vercel, so for a long
 * time production fell back to http://localhost:3000 — every canonical tag,
 * hreflang, sitemap entry, OG URL and PayPal/Midtrans return URL pointed at
 * localhost. A production build now falls back to the real domain instead
 * (NODE_ENV is inlined in client bundles too, unlike VERCEL_ENV).
 */
export const PRODUCTION_URL = 'https://arneshdiveshop.com';

export function resolveSiteUrl(env: { NEXT_PUBLIC_APP_URL?: string; NODE_ENV?: string }) {
  const explicit = env.NEXT_PUBLIC_APP_URL?.trim();
  const url = explicit || (env.NODE_ENV === 'production' ? PRODUCTION_URL : 'http://localhost:3000');
  return url.replace(/\/+$/, '');
}

export const SITE_URL = resolveSiteUrl({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NODE_ENV: process.env.NODE_ENV,
});
