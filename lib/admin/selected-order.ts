/**
 * Which order the admin Orders page shows on the right. Kept in
 * sessionStorage (per tab, gone when it closes) so returning to the page, or
 * jumping there from elsewhere in admin (e.g. a customer's order history),
 * opens that order.
 */
const SELECTED_ORDER_KEY = 'admin:orders:selected';

export function readSelectedOrderId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(SELECTED_ORDER_KEY);
  } catch {
    return null;
  }
}

export function storeSelectedOrderId(id: string) {
  try {
    window.sessionStorage.setItem(SELECTED_ORDER_KEY, id);
  } catch {
    // Storage blocked (private mode, policy): selection just isn't remembered.
  }
}
