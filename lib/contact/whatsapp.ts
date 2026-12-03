/**
 * wa.me link with a prefilled message. `number` is the digits-only form kept
 * in shop_settings.whatsapp (e.g. "628174722020").
 *
 * The same WhatsApp number is also listed on another storefront for this shop
 * (built by a different vendor), so every prefilled message names this site
 * in its first line, which is the part WhatsApp shows in the chat list. That
 * line, not the click event, is what lets the shop see which chats this site
 * brought in, and for which items.
 */
export function whatsappUrl(number: string, message?: string) {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Shown in messages as plain text; fixed so dev/preview builds still say the real site. */
export const SITE_DOMAIN = 'arneshdiveshop.com';
