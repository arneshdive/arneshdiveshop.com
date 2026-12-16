'use client';

import { use, useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslations } from 'next-intl';
import { AnimatedButton } from '@/components/ui/animated-button';
import { Link } from '@/i18n/navigation';
import { ShipmentTracking } from '@/components/account/shipment-tracking';
import { ShippingDetailsCard } from '@/components/account/shipping-details-card';
import type { OrderShippingSource } from '@/lib/shipping/order-shipping';
import type { OrderStatus } from '@/lib/db/schema';

interface ShippingOrder extends OrderShippingSource {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  trackingNumber: string | null;
  trackingCourier: string | null;
  trackingShipmentId: string | null;
  shippedAt: string | null;
}

/**
 * Everything about how an order travels: the courier's scan history and the
 * courier, service, estimate and weight. Authorised by the same API as the order
 * page, so someone else's order is a 403/404 here too.
 */
export default function OrderShippingPage({ params }: { params: Promise<{ id: string }> }) {
  const t = useTranslations('account');
  const { id } = use(params);
  const [order, setOrder] = useState<ShippingOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/orders/${id}`);
        if (!response.ok) {
          setError(
            response.status === 404 ? t('orders.detail.errors.notFound')
              : response.status === 403 ? t('orders.detail.errors.forbidden')
                : t('orders.detail.errors.loadFailed'),
          );
          return;
        }
        const data = await response.json();
        setOrder(data.order);
      } catch {
        setError(t('orders.detail.errors.loadFailed'));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [id, t]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-neutral-200 border-t-neutral-900 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-neutral-500">{t('orders.detail.loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight mb-4">{error || t('orders.detail.notFoundTitle')}</h1>
        <p className="text-neutral-500 mb-8">{t('orders.detail.notFoundDescription')}</p>
        <AnimatedButton asChild className="py-3">
          <Link href="/account/orders">{t('orders.detail.backToList')}</Link>
        </AnimatedButton>
      </div>
    );
  }

  // The tracking card needs a resi or a shipped order; before that only the
  // courier details are worth showing.
  const showTracking = Boolean(order.trackingNumber) || order.status === 'shipped' || order.status === 'delivered';

  return (
    <div>
      <Link
        href={`/account/orders/${order.id}`}
        className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 mb-6 transition-colors"
      >
        <Icon icon="solar:arrow-left-linear" className="w-4 h-4" />
        {t('orders.detail.shippingDetails.backToOrder')}
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight mb-2">{t('orders.detail.shippingDetails.pageTitle')}</h1>
        <p className="text-neutral-500">{t('orders.detail.orderNumber', { number: order.orderNumber })}</p>
      </div>

      <div className="grid gap-6">
        {showTracking && (
          <ShipmentTracking
            key={`${order.id}:${order.trackingShipmentId ?? order.trackingNumber ?? ''}`}
            orderId={order.id}
            trackingNumber={order.trackingNumber}
            courier={order.trackingCourier}
            shippedAt={order.shippedAt}
            delivered={order.status === 'delivered'}
          />
        )}
        <ShippingDetailsCard order={order} />
      </div>
    </div>
  );
}
