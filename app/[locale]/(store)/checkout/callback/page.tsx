'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Icon } from '@iconify/react';

type PaymentStatus = 'success' | 'pending' | 'failed' | 'loading';

function CheckoutCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations('checkout');
  const [status, setStatus] = useState<PaymentStatus>('loading');
  // Retry attempts are sent to Midtrans as "<orderId>_r<n>".
  const orderId = searchParams.get('order_id')?.split('_r')[0] ?? null;

  // The redirect URL's ?transaction_status= is only a hint - anyone can type
  // it. The real status comes from our API, which asks Midtrans directly.
  // While it's still pending (e.g. a VA not paid yet), keep checking for a bit.
  useEffect(() => {
    if (!orderId) {
      router.push('/account');
      return;
    }
    const id = orderId;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    async function check() {
      attempts++;
      let next: PaymentStatus = 'pending';
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          const paymentStatus: string | undefined = data.order?.payments?.[0]?.status;
          if (paymentStatus === 'paid') next = 'success';
          else if (paymentStatus === 'pending' || !paymentStatus) next = 'pending';
          else next = 'failed';
        }
      } catch {
        // Network hiccup - show pending rather than guessing.
      }
      if (cancelled) return;
      setStatus(next);
      if (next === 'pending' && attempts < 12) {
        timer = setTimeout(check, 5000);
      }
    }

    check();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderId, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900" />
      </div>
    );
  }

  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-[480px] mx-auto px-6 text-center">
        {status === 'success' && (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icon icon="solar:check-circle-bold" className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tighter mb-4">
              {t('callback.success.title')}
            </h1>
            <p className="text-neutral-500 mb-8">
              {t('callback.success.description')}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => router.push(`/account/orders/${orderId}`)}
                className="w-full py-3 px-6 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 transition-colors"
              >
                {t('callback.viewOrder')}
              </button>
              <button
                onClick={() => router.push('/account')}
                className="w-full py-3 px-6 border border-neutral-300 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
              >
                {t('callback.toAccount')}
              </button>
            </div>
          </>
        )}

        {status === 'pending' && (
          <>
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icon icon="solar:clock-circle-bold" className="w-10 h-10 text-yellow-600" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tighter mb-4">
              {t('callback.pending.title')}
            </h1>
            <p className="text-neutral-500 mb-8">
              {t('callback.pending.description')}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => router.push(`/account/orders/${orderId}`)}
                className="w-full py-3 px-6 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 transition-colors"
              >
                {t('callback.viewOrder')}
              </button>
              <button
                onClick={() => router.push('/account')}
                className="w-full py-3 px-6 border border-neutral-300 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
              >
                {t('callback.toAccount')}
              </button>
            </div>
          </>
        )}

        {status === 'failed' && (
          <>
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icon icon="solar:close-circle-bold" className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tighter mb-4">
              {t('callback.failed.title')}
            </h1>
            <p className="text-neutral-500 mb-8">
              {t('callback.failed.description')}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => router.push('/checkout')}
                className="w-full py-3 px-6 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 transition-colors"
              >
                {t('callback.retry')}
              </button>
              <button
                onClick={() => router.push('/account')}
                className="w-full py-3 px-6 border border-neutral-300 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
              >
                {t('callback.toAccount')}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function CheckoutCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900" />
      </div>
    }>
      <CheckoutCallbackContent />
    </Suspense>
  );
}
