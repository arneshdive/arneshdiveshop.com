'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { AnimatedButton } from '@/components/ui/animated-button';
import { RETRY_WINDOW_DAYS } from '@/lib/payment/retry-eligibility';

interface PayAgainOrder {
  id: string;
  status: string;
  createdAt: string | Date;
  payments: { status: string }[];
}

/** UI hint only - /api/orders/[id]/retry-payment makes the real decision. */
export function showPayAgain(order: PayAgainOrder): boolean {
  const paymentStatus = order.payments[0]?.status;
  const ageMs = Date.now() - new Date(order.createdAt).getTime();
  return (
    order.status === 'cancelled' &&
    (paymentStatus === 'failed' || paymentStatus === 'expired') &&
    ageMs <= RETRY_WINDOW_DAYS * 24 * 60 * 60 * 1000
  );
}

export function PayAgainButton({ orderId, onDone, className }: { orderId: string; onDone?: () => void; className?: string }) {
  const t = useTranslations('account.orders.payAgain');
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    setBusy(true);
    // Open synchronously (still inside the click) so popup blockers allow it.
    const tab = window.open('', '_blank');
    try {
      const response = await fetch(`/api/orders/${orderId}/retry-payment`, { method: 'POST' });
      const body = await response.json().catch(() => ({}));
      const redirectUrl = body?.data?.redirectUrl as string | undefined;
      if (!response.ok || !redirectUrl) throw new Error(body.error || t('failed'));
      if (tab) tab.location.href = redirectUrl;
      else window.location.assign(redirectUrl);
      onDone?.();
    } catch (error) {
      tab?.close();
      toast.error(error instanceof Error ? error.message : t('failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatedButton onClick={handleClick} disabled={busy} className={className}>
      {busy ? t('opening') : t('label')}
    </AnimatedButton>
  );
}
