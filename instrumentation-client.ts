import posthog from 'posthog-js';

/**
 * PostHog storefront analytics (feeds /admin/analytics via lib/analytics/posthog.ts).
 *
 * - Production only, like the Umami script in app/layout.tsx, so local dev
 *   doesn't pollute the numbers.
 * - Cookieless: no cookies or local storage; PostHog derives a privacy-
 *   preserving visitor hash server-side. Requires "Cookieless tracking" to be
 *   enabled in the PostHog project settings, otherwise events are dropped.
 * - Pageviews are captured on every client-side route change (`defaults`
 *   turns on capture_pageview: 'history_change').
 * - Admin and auth pages are excluded so staff browsing doesn't count as traffic.
 * - NEXT_PUBLIC_POSTHOG_KEY must be the public project token (phc_…). It is
 *   inlined into the browser bundle, so never put a phs_/phx_ key there.
 */

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
// Locale-prefixed too: the sign-in page lives at /en/auth, /fr/auth, …
const EXCLUDED_PATH = /^(?:\/[a-z]{2})?\/(?:admin|auth|print)(?:\/|$)/;

if (process.env.NODE_ENV === 'production' && key?.startsWith('phc_')) {
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    defaults: '2026-08-30',
    cookieless_mode: 'always',
    person_profiles: 'identified_only',
    autocapture: false, // only pageviews + our explicit track() events; keeps us well inside the free tier
    disable_session_recording: true,
    before_send: (event) => {
      if (!event) return null;
      const path = typeof window !== 'undefined' ? window.location.pathname : '';
      return EXCLUDED_PATH.test(path) ? null : event;
    },
  });
}
