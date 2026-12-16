'use client';

import { Icon } from '@iconify/react';
import { useFormatter, useTranslations } from 'next-intl';
import { buildOrderTimeline, type StepKey, type TimelineOrder, type TimelinePayment, type TimelineStep } from '@/lib/orders/timeline';
import { cn } from '@/lib/utils/cn';

const STEP_ICON: Record<StepKey, string> = {
  created: 'solar:cart-check-linear',
  payment: 'solar:wallet-money-linear',
  packing: 'solar:box-linear',
  shipping: 'solar:delivery-linear',
  delivered: 'solar:check-circle-linear',
  cancelled: 'solar:close-circle-linear',
  refunded: 'solar:refresh-linear',
};

interface OrderProgressProps {
  order: TimelineOrder;
  payment: TimelinePayment | null | undefined;
  /** Rendered inside a parent card: no background or padding of its own. */
  embedded?: boolean;
}

/** The customer-facing progress line. Read-only: it only reflects what admins and the payment gateway have recorded. */
export function OrderProgress({ order, payment, embedded }: OrderProgressProps) {
  const t = useTranslations('account.orders.detail.progress');
  const format = useFormatter();
  const steps = buildOrderTimeline(order, payment);

  const label = (step: TimelineStep) =>
    step.state === 'failed' && step.key === 'payment' ? t(`paymentStopped.${step.detail}`) : t(`steps.${step.key}`);

  const detail = (step: TimelineStep): string | null => {
    switch (step.detail) {
      case 'date': {
        if (!step.date) return null;
        const date = new Date(step.date);
        return Number.isNaN(date.getTime()) ? null : format.dateTime(date, { dateStyle: 'medium', timeStyle: 'short' });
      }
      case 'tracking':
        return step.trackingNumber ? t('detail.tracking', { number: step.trackingNumber }) : t('detail.inTransit');
      default:
        return t(`detail.${step.detail}`);
    }
  };

  return (
    <section
      aria-labelledby="order-progress-title"
      className={embedded ? undefined : 'bg-neutral-50 rounded-2xl p-5 sm:p-6'}
    >
      <h2 id="order-progress-title" className="font-semibold tracking-tight mb-5">{t('title')}</h2>
      <ol>
        {steps.map((step, index) => {
          const next = steps[index + 1];
          const text = detail(step);
          return (
            <li key={step.key} aria-current={step.state === 'current' ? 'step' : undefined} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full',
                  step.state === 'done' && (step.key === 'delivered' ? 'bg-green-600' : 'bg-neutral-900'),
                  step.state === 'current' && 'bg-white ring-2 ring-neutral-900',
                  step.state === 'upcoming' && 'bg-neutral-200',
                  step.state === 'failed' && 'bg-red-50 ring-1 ring-red-200',
                )}>
                  <Icon icon={STEP_ICON[step.key]} aria-hidden="true" className={cn(
                    'h-4 w-4',
                    step.state === 'done' && 'text-white',
                    step.state === 'current' && 'text-neutral-900',
                    step.state === 'upcoming' && 'text-neutral-400',
                    step.state === 'failed' && 'text-red-600',
                  )} />
                </div>
                {next && (
                  <div className={cn(
                    'h-8 w-px',
                    next.state === 'done' ? 'bg-neutral-900' : next.state === 'failed' ? 'bg-red-200' : 'bg-neutral-200',
                  )} />
                )}
              </div>
              <div className={cn('min-w-0 flex-1', next && 'pb-6')}>
                <p className={cn(
                  'font-medium tracking-tight',
                  (step.state === 'done' || step.state === 'current') && 'text-neutral-900',
                  step.state === 'upcoming' && 'text-neutral-400',
                  step.state === 'failed' && 'text-red-600',
                )}>
                  {label(step)}
                </p>
                {text && <p className="mt-0.5 break-words text-sm text-neutral-500">{text}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
