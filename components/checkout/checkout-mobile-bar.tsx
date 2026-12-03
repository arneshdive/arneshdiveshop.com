'use client';

import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { AnimatedButton } from '@/components/ui/animated-button';
import { MobileSummaryBar } from '@/components/ui/mobile-summary-bar';
import { formatRupiah } from '@/lib/utils/format';
import { useCheckoutTotals } from '@/components/checkout/order-summary-card';

/**
 * Checkout's bottom bar on phones (same component as the cart's): the total,
 * with shipping once a courier is picked, and the pay button stay in view.
 * Without it the summary sat below the pay button, so people paid without
 * seeing a total.
 */
export function CheckoutMobileBar({
  onPay,
  isSubmitting,
  payLabel,
  summary,
}: {
  onPay: () => void;
  isSubmitting: boolean;
  payLabel: string;
  /** The order summary card, shown in the drawer. */
  summary: React.ReactNode;
}) {
  const t = useTranslations('checkout');
  const tCart = useTranslations('cart');
  const { currency, totalCents, shippingCostCents } = useCheckoutTotals();

  return (
    <MobileSummaryBar
      totalLabel={t('summary.total')}
      total={totalCents === null ? '—' : formatRupiah(totalCents, currency)}
      totalNote={shippingCostCents === null ? `+ ${t('summary.shipping').toLowerCase()}` : undefined}
      detailsLabel={tCart('summary.detailsToggle')}
      drawerTitle={t('summary.title')}
      action={
        <AnimatedButton onClick={onPay} disabled={isSubmitting} className="w-full">
          {isSubmitting ? t('processingPayment') : payLabel}
          <Icon icon="solar:arrow-right-linear" className="w-5 h-5" />
        </AnimatedButton>
      }
    >
      <div className="p-4">{summary}</div>
    </MobileSummaryBar>
  );
}
