/**
 * Format cents to a currency string.
 *
 * CONVENTION: All prices in the database are stored as cents.
 * - IDR: Rp 850.000 is stored as 85000000 (1 Rupiah = 100 cents, no decimals shown)
 * - USD: $12.50 is stored as 1250 (1 dollar = 100 cents, PayPal/international orders)
 *
 * @param cents - Amount in cents
 * @param currency - 'IDR' (default, local/Midtrans orders) or 'USD' (international/PayPal orders)
 * @returns Formatted currency string (e.g., "Rp850.000" or "$12.50")
 */
export function formatCurrency(cents: number, currency: 'IDR' | 'USD' = 'IDR'): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(cents / 100);
}

// Alias for clarity in some contexts
export const formatRupiah = formatCurrency;

// Formats a raw numeric input value with thousands separators as the user types
// (e.g. admin form fields for price). Distinct from formatRupiah/formatCurrency,
// which render a finalized amount for read-only display.
export function formatCurrencyInput(value: string | number): string {
  const digits = typeof value === 'string' ? value.replace(/\D/g, '') : String(value);
  if (!digits) return '';
  return parseInt(digits, 10).toLocaleString('id-ID');
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
  }).format(d);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(d);
}

/**
 * Convert an ALL CAPS string (e.g. city/province names from the RajaOngkir API,
 * snapshotted verbatim onto orders at checkout) into Title Case for display.
 * Tokens of 3 chars or fewer are kept upper-case since they're usually
 * abbreviations in Indonesian region names (e.g. "DKI", "DI").
 */
export function toTitleCase(value: string): string {
  return value
    .split(' ')
    .map((word) => {
      if (word.length === 0) return word;
      if (word.length <= 3) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

// Phone helpers live in lib/phone (formatPhone, toE164, toWhatsAppDigits).
