'use client';

import { useLocale, useTranslations } from 'next-intl';
import { formatWeight, getOrderShipping, type OrderShippingSource } from '@/lib/shipping/order-shipping';

/** Courier, service, estimate and weight for an order: what the customer chose and was quoted. */
export function ShippingDetailsCard({ order }: { order: OrderShippingSource }) {
  const t = useTranslations('account.orders.detail.shippingDetails');
  const locale = useLocale();
  const info = getOrderShipping(order);

  // RajaOngkir's estimate arrives as "1-2 hari"; word it in the page's language.
  const days = info.etd?.match(/^(\d+(?:\s*-\s*\d+)?)\s*hari$/i);
  const eta = days ? t('etaDays', { range: days[1]!.replace(/\s+/g, '') }) : info.etd;

  const service = info.serviceName
    ? `${info.serviceName}${info.service && info.service !== info.serviceName ? ` (${info.service})` : ''}`
    : info.service;

  return (
    <div className="bg-neutral-50 rounded-2xl p-5 sm:p-6">
      <h3 className="font-semibold tracking-tight mb-4">{t('title')}</h3>
      {!info.courierName ? (
        <p className="text-sm text-neutral-500">{t('noCourier')}</p>
      ) : (
        <dl className="space-y-3 text-sm">
          <div className="flex items-start justify-between gap-4">
            <dt className="text-neutral-500">{t('courier')}</dt>
            <dd className="font-medium text-right">{info.courierName}</dd>
          </div>
          {service && (
            <div className="flex items-start justify-between gap-4">
              <dt className="text-neutral-500">{t('service')}</dt>
              <dd className="font-medium text-right">{service}</dd>
            </div>
          )}
          {eta && (
            <div className="flex items-start justify-between gap-4">
              <dt className="text-neutral-500">{t('eta')}</dt>
              <dd className="font-medium text-right">{eta}</dd>
            </div>
          )}
          <div className="flex items-start justify-between gap-4">
            <dt className="text-neutral-500">{t('weight')}</dt>
            <dd className="font-medium text-right">
              {info.totalGrams == null
                ? <span className="font-normal text-neutral-500">{t('weightUnknown')}</span>
                : formatWeight(info.totalGrams, locale)}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
