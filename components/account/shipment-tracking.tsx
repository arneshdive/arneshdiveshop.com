'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { AnimatedButton } from '@/components/ui/animated-button';
import { domesticCouriers, getDomesticCourier } from '@/lib/shipping/couriers';
import type { OrderTracking, TrackingEvent, TrackingStatus } from '@/lib/shipping/tracking-types';
import { cn } from '@/lib/utils/cn';

const statusStyles: Record<TrackingStatus, string> = {
  waiting: 'bg-amber-100 text-amber-800',
  inTransit: 'bg-purple-100 text-purple-800',
  outForDelivery: 'bg-blue-100 text-blue-800',
  delivered: 'bg-green-100 text-green-800',
  returned: 'bg-neutral-200 text-neutral-800',
  exception: 'bg-red-100 text-red-800',
};

interface ShipmentTrackingProps {
  orderId: string;
  trackingNumber: string | null;
  courier: string | null;
  shippedAt: string | null;
  delivered: boolean;
}

export function ShipmentTracking({ orderId, trackingNumber, courier, shippedAt, delivered }: ShipmentTrackingProps) {
  const t = useTranslations('account.orders.detail.tracking');
  const format = useFormatter();
  const section = useRef<HTMLElement>(null);
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (window.location.hash === '#shipment-tracking') section.current?.scrollIntoView();
  }, []);

  useEffect(() => {
    if (!trackingNumber) return;
    const controller = new AbortController();

    async function loadTracking() {
      try {
        const response = await fetch(`/api/orders/${orderId}/tracking`, { signal: controller.signal });
        if (!response.ok) throw new Error('Unable to load shipment tracking');
        const { tracking: result } = await response.json() as { tracking: OrderTracking | null };
        if (!controller.signal.aborted) setTracking(result);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void loadTracking();
    return () => controller.abort();
  }, [orderId, trackingNumber]);

  const number = tracking?.trackingNumber ?? trackingNumber;
  const code = getDomesticCourier(tracking?.courier ?? courier);
  const carrier = code ? domesticCouriers[code] : null;
  const status = tracking?.snapshot?.status;
  const events = tracking?.snapshot?.events ?? [];
  const city = events.find((event) => event.city)?.city;
  const changes = tracking?.changes ?? [];

  const copyTrackingNumber = async () => {
    if (!number) return;
    try {
      await navigator.clipboard.writeText(number);
      toast.success(t('copied'));
    } catch {
      toast.error(t('copyFailed'));
    }
  };

  function scanDate(event: TrackingEvent): string | null {
    if (!event.date) return null;
    // The carrier supplies the scan's clock time without a timezone.
    const scan = new Date(`${event.date}T${event.time ?? '00:00'}Z`);
    if (Number.isNaN(scan.getTime())) return null;
    return format.dateTime(scan, { dateStyle: 'medium', timeStyle: event.time ? 'short' : undefined, timeZone: 'UTC' });
  }

  const timeline = [
    ...changes.map((change) => {
      const previous = getDomesticCourier(change.previousCourier);
      const next = getDomesticCourier(change.courier);
      const title = previous && next && previous !== next
        ? t('courierChanged', { from: domesticCouriers[previous].name, to: domesticCouriers[next].name })
        : !previous && next
          ? t('courierConfirmed', { courier: domesticCouriers[next].name })
          : t('numberChanged');
      const changedAt = new Date(change.createdAt);
      // Order changes are displayed in WIB. Compare their local clock time with the carrier's scan times.
      const sortKey = new Date(changedAt.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 19);
      return {
        id: change.id,
        sortKey,
        title,
        detail: change.trackingNumber,
        date: format.dateTime(changedAt, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }),
      };
    }),
    ...events.map((event, index) => ({
      id: `scan-${index}`,
      sortKey: event.date ? `${event.date}T${event.time ?? ''}` : '',
      title: t(`event.${event.kind}`),
      detail: event.city,
      date: scanDate(event),
    })),
  ].sort((a, b) => b.sortKey.localeCompare(a.sortKey));

  const waiting = tracking?.state === 'pending' || status === 'waiting';
  return (
    <section ref={section} id="shipment-tracking" aria-labelledby="shipment-tracking-title" className="scroll-mt-28 bg-neutral-50 rounded-2xl p-5 sm:p-6 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 id="shipment-tracking-title" className="font-semibold tracking-tight">{t('title')}</h3>
        {status && <span className={cn('rounded-full px-3 py-1 text-xs font-medium', statusStyles[status])}>{t(`event.${status}`)}</span>}
      </div>
      {number ? (
        <>
          <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs text-neutral-500">{carrier?.name ?? t('numberLabel')}</p>
              <p className="break-all font-mono text-lg font-semibold tracking-wide">{number}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <AnimatedButton type="button" variant="outline" size="xs" onClick={copyTrackingNumber}>
                <Icon icon="solar:copy-linear" className="w-4 h-4" />
                {t('copyHint')}
              </AnimatedButton>
              {carrier && (
                <AnimatedButton variant="outline" size="xs" asChild>
                  <a href={carrier.trackingUrl} target="_blank" rel="noopener noreferrer">
                    {t('officialSite')}
                    <Icon icon="solar:arrow-right-up-linear" className="w-4 h-4" />
                  </a>
                </AnimatedButton>
              )}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-500" aria-live="polite">
            {shippedAt && <p>{t('shippedOn', { date: format.dateTime(new Date(shippedAt), { dateStyle: 'medium', timeZone: 'Asia/Jakarta' }) })}</p>}
            {city && <p>{t('lastLocation', { city })}</p>}
            {tracking?.lastUpdatedAt && (
              <p>{t('lastUpdated', { date: format.dateTime(new Date(tracking.lastUpdatedAt), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) })}</p>
            )}
            {!tracking && !failed && <p>{t('loading')}</p>}
            {waiting && carrier && <p>{t('waitingForScan', { courier: carrier.name })}</p>}
            {(failed || tracking?.state === 'unavailable') && <p>{t('unavailable')}</p>}
            {tracking?.state === 'manual' && !carrier && !courier && <p>{t('carrierUnknown')}</p>}
          </div>
          {timeline.length > 0 && (
            <ol className="mt-5 ml-1.5 space-y-4 border-l border-neutral-200 pl-4">
              {timeline.map((item) => (
                <li key={item.id} className="relative min-w-0">
                  <span aria-hidden="true" className="absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-neutral-50 bg-neutral-500" />
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="break-words text-xs text-neutral-500">{[item.date, item.detail].filter(Boolean).join(' · ')}</p>
                </li>
              ))}
            </ol>
          )}
        </>
      ) : (
        <p className="text-sm text-neutral-600">{delivered ? t('noNumber') : t('inTransit')}</p>
      )}
    </section>
  );
}
