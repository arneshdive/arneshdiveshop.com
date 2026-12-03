const INTL_LOCALES: Record<string, string> = {
  id: 'id-ID',
  en: 'en-GB',
  es: 'es-ES',
  fr: 'fr-FR',
  ja: 'ja-JP',
};

function monthName(month: number, locale: string): string {
  return new Intl.DateTimeFormat(INTL_LOCALES[locale] ?? locale, {
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2024, month - 1, 1)));
}

/**
 * Groups months (1–12) into consecutive runs, wrapping across the new year,
 * e.g. [1, 2, 10, 11, 12] → [[10, 2]] and [4, 5, 6, 9] → [[4, 6], [9, 9]].
 * Returns null when every month is included (year-round).
 */
export function groupMonthRuns(months: number[]): Array<[number, number]> | null {
  const set = new Set(months.filter((m) => Number.isInteger(m) && m >= 1 && m <= 12));
  if (set.size === 0) return [];
  if (set.size === 12) return null;

  // Start scanning just after a month that is not included, so a run that
  // wraps December → January is kept together.
  let start = 1;
  while (set.has(start)) start += 1;

  const runs: Array<[number, number]> = [];
  let runStart: number | null = null;
  let previous = 0;
  for (let i = 1; i <= 12; i += 1) {
    const month = ((start + i - 1) % 12) + 1;
    if (set.has(month)) {
      if (runStart === null) runStart = month;
      previous = month;
    } else if (runStart !== null) {
      runs.push([runStart, previous]);
      runStart = null;
    }
  }
  if (runStart !== null) runs.push([runStart, previous]);
  return runs;
}

/** "Apr–Nov", "Okt–Feb, Jun" … or `yearRoundLabel` when all 12 months are listed. */
export function formatMonthRanges(months: number[], locale: string, yearRoundLabel: string): string {
  const runs = groupMonthRuns(months);
  if (runs === null) return yearRoundLabel;
  return runs
    .map(([from, to]) =>
      from === to ? monthName(from, locale) : `${monthName(from, locale)}–${monthName(to, locale)}`,
    )
    .join(', ');
}
