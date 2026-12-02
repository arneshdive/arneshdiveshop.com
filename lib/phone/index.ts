import {
  parsePhoneNumberFromString,
  getCountries,
  getCountryCallingCode,
  type CountryCode,
  type PhoneNumber,
} from 'libphonenumber-js';

/**
 * Single source of truth for phone numbers across the app.
 *
 * - Storage format: E.164, e.g. "+6281234567890" (`toE164`).
 * - Display format: "+62 812-3456-7890" (`formatPhone`).
 * - Input: `components/ui/phone-input.tsx` (country picker, default +62).
 *
 * Older rows in the DB were stored as "081234567890", "6281234567890",
 * "62812345678" or "+6281234567890" - every helper here reads all of those, so
 * nothing breaks for existing customers even before the backfill runs.
 */

export const DEFAULT_PHONE_COUNTRY: CountryCode = 'ID';

export type { CountryCode };

export function isSupportedCountry(code: string): code is CountryCode {
  return (getCountries() as string[]).includes(code);
}

export function listPhoneCountries(): { code: CountryCode; dialCode: string }[] {
  return getCountries().map((code) => ({ code, dialCode: `+${getCountryCallingCode(code)}` }));
}

export function getDialCode(country: CountryCode): string {
  return `+${getCountryCallingCode(country)}`;
}

function resolveDefault(defaultCountry?: string | null): CountryCode {
  return defaultCountry && isSupportedCountry(defaultCountry) ? defaultCountry : DEFAULT_PHONE_COUNTRY;
}

/**
 * Parse any phone string we may encounter (user input or legacy DB value).
 * `defaultCountry` is only used for numbers written without a country code.
 */
export function parsePhone(raw: string | null | undefined, defaultCountry?: string | null): PhoneNumber | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const country = resolveDefault(defaultCountry);
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return null;

  if (trimmed.startsWith('+')) {
    return parsePhoneNumberFromString(`+${digits}`) ?? null;
  }
  // "00" international dialing prefix, e.g. "0043664..." -> "+43664..."
  if (digits.startsWith('00')) {
    return parsePhoneNumberFromString(`+${digits.slice(2)}`) ?? null;
  }
  // Country code written without "+", e.g. legacy "6281234567890". Without
  // this, "62812345678" would be read as a national number (+62 628...).
  const callingCode = getCountryCallingCode(country);
  if (digits.startsWith(callingCode) && !digits.startsWith('0')) {
    const withPlus = parsePhoneNumberFromString(`+${digits}`);
    if (withPlus?.isValid()) return withPlus;
  }
  return parsePhoneNumberFromString(digits, country) ?? null;
}

export function isValidPhone(raw: string | null | undefined, defaultCountry?: string | null): boolean {
  return parsePhone(raw, defaultCountry)?.isValid() ?? false;
}

/** E.164 ("+6281234567890") for a valid number, otherwise null. */
export function toE164(raw: string | null | undefined, defaultCountry?: string | null): string | null {
  const parsed = parsePhone(raw, defaultCountry);
  return parsed?.isValid() ? parsed.number : null;
}

/**
 * Display format used everywhere: "+62 812-3456-7890". Falls back to the raw
 * string if it can't be parsed, so we never hide data an admin needs to see.
 */
export function formatPhone(raw: string | null | undefined, defaultCountry?: string | null): string {
  if (!raw) return '';
  // Old international checkouts stored numbers as typed, without a calling
  // code ("4155552671"). Without a known country, don't guess Indonesia and
  // show a wrong +62 number - show it as stored.
  const digits = raw.replace(/\D/g, '');
  if (!defaultCountry && !raw.trim().startsWith('+') && !/^(0|62)/.test(digits)) return raw;
  const parsed = parsePhone(raw, defaultCountry);
  if (!parsed?.isValid()) return raw;

  if (parsed.country === 'ID') {
    // National format is "0812-3456-7890" / "(021) 5551234"; drop the trunk 0.
    const national = parsed.formatNational().replace(/^\(0(\d+)\)\s*/, '$1 ').replace(/^0/, '');
    return `+${parsed.countryCallingCode} ${national}`;
  }
  return parsed.formatInternational();
}

/** Digits only, for wa.me links: "6281234567890". */
export function toWhatsAppDigits(raw: string | null | undefined): string {
  const e164 = toE164(raw);
  return e164 ? e164.slice(1) : (raw ?? '').replace(/\D/g, '');
}

/** Same number regardless of how it was written ("0812..." vs "+62812..."). */
export function isSamePhone(a: string | null | undefined, b: string | null | undefined): boolean {
  const na = toE164(a) ?? (a ?? '').replace(/\D/g, '');
  const nb = toE164(b) ?? (b ?? '').replace(/\D/g, '');
  return na === nb;
}
