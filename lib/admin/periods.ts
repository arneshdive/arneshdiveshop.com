/**
 * Reporting periods for the admin dashboard + analytics pages.
 *
 * Buckets are computed in the shop's timezone (WIB) so "Hari ini" means the
 * Jakarta calendar day, not the server's UTC day. Each period is compared
 * against the equally-long window immediately before it, bucket by bucket.
 */

export const SHOP_TIMEZONE = 'Asia/Jakarta';
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000; // Jakarta has no DST

export type Period = 'today' | '7d' | '30d';
export const PERIODS: Period[] = ['today', '7d', '30d'];

export function parsePeriod(value: string | null): Period {
  return PERIODS.includes(value as Period) ? (value as Period) : '7d';
}

export type Bucket = {
  /** Key matching what SQL / Umami return for this bucket, e.g. "2026-12-02" or "2026-12-02 14". */
  key: string;
  label: string;
  start: Date;
};

export type PeriodRange = {
  unit: 'hour' | 'day';
  start: Date; // inclusive, UTC instant
  end: Date; // exclusive
  prevStart: Date;
  prevEnd: Date;
  buckets: Bucket[];
  prevBuckets: Bucket[];
};

/** Midnight (WIB) of the Jakarta calendar day containing `d`, as a UTC instant. */
function wibMidnight(d: Date): Date {
  const shifted = new Date(d.getTime() + WIB_OFFSET_MS);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - WIB_OFFSET_MS);
}

/** Bucket key in WIB: "YYYY-MM-DD" for days, "YYYY-MM-DD HH" for hours. */
export function bucketKey(d: Date, unit: 'hour' | 'day'): string {
  const iso = new Date(d.getTime() + WIB_OFFSET_MS).toISOString(); // 2026-12-02T14:00:00.000Z
  return unit === 'day' ? iso.slice(0, 10) : `${iso.slice(0, 10)} ${iso.slice(11, 13)}`;
}

function buildBuckets(start: Date, count: number, unit: 'hour' | 'day'): Bucket[] {
  const step = unit === 'hour' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  return Array.from({ length: count }, (_, i) => {
    const s = new Date(start.getTime() + i * step);
    const label =
      unit === 'hour'
        ? `${bucketKey(s, 'hour').slice(11)}:00`
        : s.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: SHOP_TIMEZONE });
    return { key: bucketKey(s, unit), label, start: s };
  });
}

export function getPeriodRange(period: Period, now = new Date()): PeriodRange {
  const DAY = 24 * 60 * 60 * 1000;
  const todayStart = wibMidnight(now);

  if (period === 'today') {
    const start = todayStart;
    const end = new Date(start.getTime() + DAY);
    const prevStart = new Date(start.getTime() - DAY);
    return {
      unit: 'hour',
      start,
      end,
      prevStart,
      prevEnd: start,
      buckets: buildBuckets(start, 24, 'hour'),
      prevBuckets: buildBuckets(prevStart, 24, 'hour'),
    };
  }

  const days = period === '7d' ? 7 : 30;
  const end = new Date(todayStart.getTime() + DAY); // through end of today
  const start = new Date(end.getTime() - days * DAY);
  const prevStart = new Date(start.getTime() - days * DAY);
  return {
    unit: 'day',
    start,
    end,
    prevStart,
    prevEnd: start,
    buckets: buildBuckets(start, days, 'day'),
    prevBuckets: buildBuckets(prevStart, days, 'day'),
  };
}

export function pctChange(current: number, previous: number): number | null {
  if (!previous) return current ? null : 0; // null = "new" (no baseline)
  return ((current - previous) / previous) * 100;
}
