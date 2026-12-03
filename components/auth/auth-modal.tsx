'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Icon } from '@iconify/react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { AuthCard } from '@/components/auth/auth-card';
import { useAuthModal } from '@/lib/store/auth-modal';
import { useCartStore } from '@/lib/store/cart';
import { useWishlistStore } from '@/lib/store/wishlist';

/**
 * In-page sign-in / sign-up, opened through `useAuthModal().open(...)`.
 * A bottom sheet on phones, a centred dialog from `sm` up. Mounted once in
 * the store layout.
 *
 * Opens on the "Daftar" tab: whoever lands here tried to use an account
 * feature without one, so most of them don't have an account yet. Existing
 * customers are one tab away (and the code flow is the same either way).
 */
export function AuthModal() {
  const t = useTranslations('wishlist.authModal');
  const router = useRouter();
  const { isOpen, reason, onSignedIn, close } = useAuthModal();

  const handleSignedIn = async () => {
    try {
      // verify-otp moved any guest cart into the account; pull it back in.
      useCartStore.setState({ isSynced: false });
      await useWishlistStore.getState().load(true);
      await onSignedIn?.();
    } finally {
      close();
      // Server components that read the session (header, account links)
      // re-render without a navigation; client state — selected variant,
      // quantity, scroll — survives.
      router.refresh();
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-[28px] bg-white px-6 pt-6 pb-8 text-neutral-900 shadow-xl focus:outline-none animate-drawer-up sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-[440px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-8 sm:animate-none"
        >
          {/* Grab handle: reads as a sheet on phones. Decorative. */}
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" aria-hidden="true" />

          <Dialog.Close
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
            aria-label={t('close')}
          >
            <Icon icon="solar:close-circle-linear" className="h-6 w-6" aria-hidden="true" />
          </Dialog.Close>

          <Dialog.Title className="sr-only">{t('dialogTitle')}</Dialog.Title>

          <div className="flex flex-col gap-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100" aria-hidden="true">
              <Icon icon={reason === 'wishlist' ? 'solar:heart-bold' : 'solar:user-linear'} className="h-6 w-6 text-neutral-900" />
            </div>
            <AuthCard
              initialMode="register"
              doneLabel={t('finishing')}
              onSignedIn={handleSignedIn}
              heading={{
                register: { title: t('registerTitle'), description: t('registerDescription') },
                login: { title: t('loginTitle'), description: t('loginDescription') },
              }}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
