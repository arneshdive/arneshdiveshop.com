'use client';

import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { useCartStore } from '@/lib/store/cart';
import { useShopWhatsapp } from '@/components/contact/shop-contact-context';
import { whatsappUrl, SITE_DOMAIN } from '@/lib/contact/whatsapp';

/**
 * Quiet "need help?" line for the cart and checkout, in the same style as the
 * checkout's login hint. The prefilled message lists the cart, so the shop
 * knows what the customer is asking about without a back-and-forth.
 */
export function WhatsappHelpNote({ location, className = '' }: { location: 'cart' | 'checkout'; className?: string }) {
  const t = useTranslations('contact');
  const whatsapp = useShopWhatsapp();
  const items = useCartStore((s) => s.items);

  if (!whatsapp) return null;

  const lines = items
    .map((i) => `- ${i.product.name}${i.variant?.name ? ` (${i.variant.name})` : ''} x${i.quantity}`)
    .join('\n');
  const message = lines
    ? t('cartMessage', { site: SITE_DOMAIN, items: lines })
    : t('generalMessage', { site: SITE_DOMAIN });

  return (
    <p
      className={`flex items-start gap-3 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-600 ${className}`}
      data-contact-location={location}
    >
      <Icon icon="mdi:whatsapp" className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#25D366]" />
      <span>
        {t('helpPrompt')}{' '}
        <a
          href={whatsappUrl(whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-neutral-900 underline underline-offset-2"
        >
          {t('helpLink')}
        </a>
      </span>
    </p>
  );
}
