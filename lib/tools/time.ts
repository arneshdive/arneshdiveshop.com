/**
 * Parses a breath-hold time typed by a person: "3:30", "03:30", "3.30",
 * "210" (plain seconds) or "3m30s". Returns whole seconds, or null when the
 * input can't be read.
 */
export function parseDuration(input: string): number | null {
  const s = input.trim().toLowerCase();
  if (!s) return null;

  const colon = s.match(/^(\d{1,2})\s*[:.,']\s*(\d{1,2})$/);
  if (colon) {
    const min = Number(colon[1]);
    const sec = Number(colon[2]);
    if (sec >= 60) return null;
    return min * 60 + sec;
  }

  const units = s.match(/^(?:(\d{1,2})\s*m(?:in)?)?\s*(?:(\d{1,3})\s*s(?:ec|ek|detik)?)?$/);
  if (units && (units[1] || units[2])) {
    return Number(units[1] ?? 0) * 60 + Number(units[2] ?? 0);
  }

  if (/^\d{1,4}$/.test(s)) return Number(s);
  return null;
}

/** 135 → "2:15". Negative values are clamped to 0. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const min = Math.floor(s / 60);
  const sec = s % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}
