'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { useWishlistStore } from '@/lib/store/wishlist';
import { useAuthModal } from '@/lib/store/auth-modal';
import { track } from '@/lib/analytics/track';

/**
 * Saved state + toggle for one product's heart. Guests are asked to sign up
 * in place (<AuthModal />); once they're in, the save they asked for goes
 * through by itself, so they never have to tap the heart twice.
 */
export function useWishlist(productId: string) {
  const t = useTranslations('wishlist');
  const router = useRouter();
  const saved = useWishlistStore((s) => s.ids.has(productId));
  const load = useWishlistStore((s) => s.load);
  const openAuth = useAuthModal((s) => s.open);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    const result = await useWishlistStore.getState().add(productId);
    if (result === 'ok') {
      track('add_to_wishlist', { productId });
      toast.success(t('savedToast'), {
        action: { label: t('viewAction'), onClick: () => router.push('/account/wishlist') },
      });
    } else if (result === 'needs-auth') {
      openAuth({ reason: 'wishlist', onSignedIn: save });
    } else {
      toast.error(t('errorToast'));
    }
  };

  const unsave = async () => {
    const result = await useWishlistStore.getState().remove(productId);
    if (result === 'ok') {
      toast(t('removedToast'), {
        action: { label: t('undoAction'), onClick: () => save() },
      });
    } else if (result === 'needs-auth') {
      openAuth({ reason: 'wishlist' });
    } else {
      toast.error(t('errorToast'));
    }
  };

  const toggle = () => (saved ? unsave() : save());

  return { saved, toggle };
}
