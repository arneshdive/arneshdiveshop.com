'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';

/**
 * The "added to cart" / "couldn't add" toasts, shared by the product page and
 * the quick-add on product cards so both say the same thing.
 *
 * One short line and one short button, nothing else: the shopper just
 * clicked the product, so repeating its (often long) name only made the
 * toast wrap and get cut off. The title says where it went ("Ditambahkan ke
 * keranjang"), so the button can stay a plain "Lihat". It navigates with the locale-aware client router: a hard
 * `window.location.href = '/cart'` reloaded the whole app and dropped an
 * /en or /ja visitor back into the default-locale cart.
 */
export function useCartToast() {
  const t = useTranslations('product');
  const router = useRouter();

  return {
    added() {
      toast.success(t('addedToast'), {
        action: { label: t('viewCartAction'), onClick: () => router.push('/cart') },
      });
    },
    failed() {
      toast.error(t('addToCartErrorToast'));
    },
  };
}
