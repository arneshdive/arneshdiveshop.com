import { isValidPhone, toE164 } from '@/lib/phone';

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Checkout phone rules - delegate to lib/phone (single source of truth).
 * The phone input sends E.164 ("+6281234567890"); `countryCode` (the shipping
 * country) is only used to read older values typed without a country code.
 * Any country's number is accepted, e.g. an expat in Bali with a +44 number.
 */
export function isValidCheckoutPhone(phone: string, countryCode: string): boolean {
  return isValidPhone(phone, countryCode);
}

/** E.164 for storage. Only call after `isValidCheckoutPhone` passed. */
export function normalizeCheckoutPhone(phone: string, countryCode: string): string {
  return toE164(phone, countryCode) ?? phone.trim();
}

export function isValidPostalCode(code: string): boolean {
  return /^\d{5}$/.test(code);
}
