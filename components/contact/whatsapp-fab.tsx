'use client';

import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { usePathname } from '@/i18n/navigation';
import { useShopWhatsapp } from '@/components/contact/shop-contact-context';
import { whatsappUrl, SITE_DOMAIN } from '@/lib/contact/whatsapp';

// Pages with their own sticky bottom bar or a form in progress: a floating
// button there would cover "Checkout"/"Bayar" or pull people out of paying.
const HIDDEN_ON = /^\/(cart|checkout|account|auth)(\/|$)/;
const PRODUCT_PAGE = /^\/produk\/[^/]+$/;

/**
 * WhatsApp green is used only for WhatsApp itself (icon/button), so it reads
 * as WhatsApp at a glance while the rest of the store stays monochrome.
 *
 * Mobile-only floating WhatsApp button (desktop has the footer and product-page button). */
export function WhatsappFab() {
  const t = useTranslations('contact');
  const whatsapp = useShopWhatsapp();
  const pathname = usePathname();

  if (!whatsapp || HIDDEN_ON.test(pathname)) return null;

  // On a product page the button asks about that product (by its link), so
  // the shop knows which item without having to ask.
  const message = PRODUCT_PAGE.test(pathname)
    ? t('pageMessage', { site: SITE_DOMAIN, url: `https://${SITE_DOMAIN}${pathname}` })
    : t('generalMessage', { site: SITE_DOMAIN });

  return (
    <a
      href={whatsappUrl(whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('fabLabel')}
      data-contact-location="floating"
      className="lg:hidden fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
    >
      <Icon icon="mdi:whatsapp" className="h-7 w-7" />
    </a>
  );
}
