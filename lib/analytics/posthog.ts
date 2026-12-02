import { SHOP_TIMEZONE, type PeriodRange } from '@/lib/admin/periods';

/**
 * Server-side PostHog client for the admin analytics page (HogQL Query API).
 * Docs: https://posthog.com/docs/api/queries (limit: 240 req/min, 2400/h per project).
 *
 * Env: POSTHOG_API_HOST (https://eu.posthog.com | https://us.posthog.com),
 * POSTHOG_PROJECT_ID, POSTHOG_PERSONAL_API_KEY (phx_, scope "Query: Read").
 *
 * Data comes from two sources that share property names:
 * - live storefront events from posthog-js (instrumentation-client.ts)
 * - Umami history imported once from its CSV export, where distinct_id is the
 *   Umami session id and `umami_visit_id` stands in for `$session_id`.
 */

export function isPostHogConfigured() {
  return Boolean(
    process.env.POSTHOG_API_HOST && process.env.POSTHOG_PROJECT_ID && process.env.POSTHOG_PERSONAL_API_KEY,
  );
}

type QueryResult = { results: unknown[][]; columns: string[] };

// Results are cached per server instance for 5 minutes: switching periods or
// refreshing the page shouldn't re-run ClickHouse queries every time.
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; value: QueryResult }>();

async function hogql(query: string, name: string): Promise<QueryResult> {
  const hit = cache.get(query);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;

  const res = await fetch(
    `${process.env.POSTHOG_API_HOST}/api/projects/${process.env.POSTHOG_PROJECT_ID}/query/`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      // force_blocking: PostHog otherwise serves its own cached result for an
      // identical query, which goes stale for today's buckets. The in-process
      // cache above is what keeps request volume down.
      body: JSON.stringify({
        query: { kind: 'HogQLQuery', query },
        name: `admin-analytics:${name}`,
        refresh: 'force_blocking',
      }),
      cache: 'no-store',
    },
  );
  if (!res.ok) {
    throw new Error(`PostHog query ${name} failed: ${res.status} ${(await res.text().catch(() => '')).slice(0, 300)}`);
  }
  const value = (await res.json()) as QueryResult;
  cache.set(query, { at: Date.now(), value });
  return value;
}

// Dates are generated server-side (never user input), so inlining is safe.
const ts = (d: Date) => `toDateTime('${d.toISOString().slice(0, 19).replace('T', ' ')}', 'UTC')`;
const SESSION = `coalesce(properties.$session_id, properties.umami_visit_id)`;
const LOCAL_TS = `toTimeZone(timestamp, '${SHOP_TIMEZONE}')`;
// Staff pages aren't storefront traffic. The live tracker already skips them,
// but the imported Umami history includes them.
const STOREFRONT = `NOT match(coalesce(properties.$pathname, ''), '^/(admin|auth|print)(/|$)')`;

const num = (v: unknown) => Number(v ?? 0) || 0;

export async function getTrafficOverview(range: PeriodRange) {
  const cur = `timestamp >= ${ts(range.start)} AND timestamp < ${ts(range.end)}`;
  const prev = `timestamp >= ${ts(range.prevStart)} AND timestamp < ${ts(range.prevEnd)}`;
  const both = `timestamp >= ${ts(range.prevStart)} AND timestamp < ${ts(range.end)}`;
  const bucketFmt = range.unit === 'day' ? '%Y-%m-%d' : '%Y-%m-%d %H';

  const breakdown = (expr: string, metric: string, label: string) =>
    hogql(
      `SELECT ${expr} AS k, ${metric} AS v
       FROM events
       WHERE event = '$pageview' AND ${STOREFRONT} AND ${cur}
       GROUP BY k ORDER BY v DESC LIMIT 5`,
      label,
    );

  const [totals, series, referrers, paths, countries, devices] = await Promise.all([
    hogql(
      `SELECT
         countIf(event = '$pageview' AND ${cur}) AS pageviews,
         uniqIf(distinct_id, event = '$pageview' AND ${cur}) AS visitors,
         uniqIf(${SESSION}, event = '$pageview' AND ${cur}) AS visits,
         countIf(event = '$pageview' AND ${prev}) AS pageviews_prev,
         uniqIf(distinct_id, event = '$pageview' AND ${prev}) AS visitors_prev,
         uniqIf(${SESSION}, event = '$pageview' AND ${prev}) AS visits_prev,
         uniqIf(distinct_id, event = 'add_to_cart' AND ${cur}) AS f_cart,
         uniqIf(distinct_id, event = 'checkout_started' AND ${cur}) AS f_checkout,
         uniqIf(distinct_id, event = 'purchase_completed' AND ${cur}) AS f_purchase
       FROM events
       WHERE ${STOREFRONT} AND ${both}`,
      'totals',
    ),
    hogql(
      `SELECT formatDateTime(${LOCAL_TS}, '${bucketFmt}') AS k, count() AS pageviews, uniq(${SESSION}) AS visits
       FROM events
       WHERE event = '$pageview' AND ${STOREFRONT} AND ${both}
       GROUP BY k`,
      'series',
    ),
    breakdown(`coalesce(nullIf(properties.$referring_domain, '$direct'), '')`, 'uniq(distinct_id)', 'referrers'),
    breakdown(`properties.$pathname`, 'count()', 'paths'),
    breakdown(`properties.$geoip_country_code`, 'uniq(distinct_id)', 'countries'),
    breakdown(`lower(properties.$device_type)`, 'uniq(distinct_id)', 'devices'),
  ]);

  const t = totals.results[0] ?? [];
  const [pageviews, visitors, visits, pageviewsPrev, visitorsPrev, visitsPrev, fCart, fCheckout, fPurchase] =
    t.map(num);

  const byBucket = new Map(series.results.map((r) => [String(r[0]), { pageviews: num(r[1]), visits: num(r[2]) }]));
  const rows = (r: QueryResult) => r.results.map((row) => ({ key: row[0] == null ? '' : String(row[0]), value: num(row[1]) }));

  return {
    totals: {
      visitors: visitors ?? 0,
      visits: visits ?? 0,
      pageviews: pageviews ?? 0,
      prev: { visitors: visitorsPrev ?? 0, visits: visitsPrev ?? 0, pageviews: pageviewsPrev ?? 0 },
    },
    series: range.buckets.map((b, i) => {
      const c = byBucket.get(b.key);
      const p = byBucket.get(range.prevBuckets[i]!.key);
      return {
        label: b.label,
        visits: c?.visits ?? 0,
        visitsPrev: p?.visits ?? 0,
        pageviews: c?.pageviews ?? 0,
        pageviewsPrev: p?.pageviews ?? 0,
      };
    }),
    // Unique visitors reaching each step; events come from lib/analytics/track.ts
    funnel: [
      { label: 'Pengunjung', value: visitors ?? 0 },
      { label: 'Tambah ke keranjang', value: fCart ?? 0 },
      { label: 'Mulai checkout', value: fCheckout ?? 0 },
      { label: 'Pembayaran berhasil', value: fPurchase ?? 0 },
    ],
    referrers: rows(referrers).map((r) => ({ label: r.key || 'Langsung', value: r.value })),
    paths: rows(paths).map((r) => ({ label: r.key || '/', value: r.value })),
    countries: rows(countries).map((r) => ({ code: r.key, value: r.value })),
    devices: rows(devices).map((r) => ({ label: r.key || 'unknown', value: r.value })),
  };
}

export type TrafficOverview = Awaited<ReturnType<typeof getTrafficOverview>>;
