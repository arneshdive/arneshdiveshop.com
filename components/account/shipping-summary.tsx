'use client';

import { Icon } from '@iconify/react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { getOrderShipping, shippingTitle, type OrderShippingSource } from '@/lib/shipping/order-shipping';

interface ShippingSummaryProps {
  orderId: string;
  order: OrderShippingSource;
  trackingNumber: string | null;
  /** Rendered inside a parent card: no background or padding of its own. */
  embedded?: boolean;
}

/**
 * One compact line on the order page: courier + service, the resi to copy, and
 * the way to the full shipping page (tracking history, weight, estimate).
 */
export function ShippingSummary({ orderId, order, trackingNumber, embedded }: ShippingSummaryProps) {
  const t = useTranslations('account.orders.detail');
  const title = shippingTitle(getOrderShipping(order));

  const copy = async () => {
    if (!trackingNumber) return;
    try {
      await navigator.clipboard.writeText(trackingNumber);
      toast.success(t('tracking.copied'));
    } catch {
      toast.error(t('tracking.copyFailed'));
    }
  };

  return (
    <section aria-label={t('shippingDetails.title')} className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        !embedded && 'bg-neutral-50 rounded-2xl p-5 sm:p-6',
      )}
    >
      <div className="min-w-0">
        <p className="text-xs text-neutral-500">{title ?? t('shippingDetails.title')}</p>
        {trackingNumber ? (
          <div className="flex items-center gap-2">
            <p className="break-all font-mono text-lg font-semibold tracking-wide">{trackingNumber}</p>
            <button
              type="button"
              onClick={copy}
              title={t('tracking.copyHint')}
              aria-label={t('tracking.copyHint')}
              className="shrink-0 rounded-lg p-2 text-neutral-400 transition-colors hover:text-neutral-700"
            >
              <Icon icon="solar:copy-linear" className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <p className="text-sm text-neutral-600">{t('shippingDetails.noTracking')}</p>
        )}
      </div>
      <Link
        href={`/account/orders/${orderId}/pengiriman`}
        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-neutral-900 underline-offset-4 hover:underline"
      >
        {t('shippingDetails.viewDetails')}
        <Icon icon="solar:arrow-right-linear" className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
