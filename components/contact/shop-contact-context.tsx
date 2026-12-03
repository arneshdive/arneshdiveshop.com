'use client';

import { createContext, useContext } from 'react';

type ShopContact = { whatsapp: string };

const ShopContactContext = createContext<ShopContact | null>(null);

/** Carries the shop's WhatsApp number (from shop_settings) to client components. */
export function ShopContactProvider({ whatsapp, children }: ShopContact & { children: React.ReactNode }) {
  return <ShopContactContext.Provider value={{ whatsapp }}>{children}</ShopContactContext.Provider>;
}

/** Digits-only WhatsApp number, or null outside the storefront / when unset. */
export function useShopWhatsapp() {
  return useContext(ShopContactContext)?.whatsapp || null;
}
