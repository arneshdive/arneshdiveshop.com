'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import Image from 'next/image';
import { toast } from 'sonner';
import { formatRupiah, formatDate, toTitleCase } from '@/lib/utils/format';
import { orderStatusConfig } from '@/lib/constants/order-status';
import { cn } from '@/lib/utils/cn';
import { productImageUrl } from '@/lib/utils/product-image';
import type { OrderStatus } from '@/lib/db/schema';
import { formatPhone } from '@/lib/phone';
import { FieldLabel, baseInputStyles } from '@/components/admin/input';
import { Combobox } from '@/components/admin/combobox';
import { describeShippingMethod, domesticCourierCodes, domesticCouriers, getDomesticCourier } from '@/lib/shipping/couriers';

type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'cancelled' | 'refunded';

const paymentStatusLabel: Record<PaymentStatus, { label: string; className: string }> = {
  pending: { label: 'Menunggu', className: 'text-amber-600' },
  paid: { label: 'Dibayar', className: 'text-green-600' },
  failed: { label: 'Gagal', className: 'text-red-600' },
  expired: { label: 'Kedaluwarsa', className: 'text-red-600' },
  cancelled: { label: 'Dibatalkan', className: 'text-red-600' },
  refunded: { label: 'Dikembalikan', className: 'text-neutral-500' },
};

// Valid status transitions
// Note: pending_payment -> processing is NOT allowed manually
// Payment confirmation comes from Midtrans webhook
const VALID_TRANSITIONS: Record<OrderStatus, { status: OrderStatus; label: string }[]> = {
  pending_payment: [
    { status: 'cancelled', label: 'Batalkan' },
  ],
  processing: [
    { status: 'shipped', label: 'Kirim Pesanan' },
    { status: 'cancelled', label: 'Batalkan' },
  ],
  shipped: [
    { status: 'delivered', label: 'Tandai Diterima' },
    { status: 'cancelled', label: 'Batalkan' },
  ],
  delivered: [
    { status: 'refunded', label: 'Refund' },
  ],
  cancelled: [],
  refunded: [],
};

// API Order type from admin orders page
interface ApiOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  trackingNumber: string | null;
  trackingCourier?: string | null;
  trackingShipmentId?: string | null;
  shippingMethod?: string | null;
  shippedAt: string | null;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  discountCents: number;
  totalCents: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  shippingFirstName: string;
  shippingLastName: string;
  shippingPhone: string | null;
  shippingCountryCode?: string | null;
  shippingAddress1: string;
  shippingAddress2: string | null;
  shippingCity: string;
  shippingState: string | null;
  shippingPostalCode: string;
  shippingCountry: string;
  notes: string | null;
  customer: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
  };
  items: Array<{
    id: string;
    productId: string;
    variantId: string | null;
    name: string;
    quantity: number;
    priceCents: number;
    product: {
      id: string;
      name: string;
      slug: string;
      images: string[] | null;
    };
    variant: { id: string; name: string } | null;
  }>;
  payments: Array<{
    id: string;
    status: PaymentStatus;
    amountCents: number;
    provider: string;
    paymentMethod: string | null;
    paidAt: string | null;
  }>;
}

interface OrderDetailProps {
  order: ApiOrder | null;
  onStatusUpdate?: () => void;
}

// Statuses where a tracking number can be entered or changed. Unpaid,
// cancelled and refunded orders won't ship; the API enforces the same rule.
const TRACKING_EDITABLE: OrderStatus[] = ['processing', 'shipped', 'delivered'];

type StepState = 'done' | 'current' | 'upcoming' | 'failed';

interface TimelineStep {
  key: 'created' | 'payment' | 'packing' | 'shipping' | 'delivered' | 'cancelled' | 'refunded';
  icon: string;
  label: string;
  detail?: string;
  state: StepState;
}

const PAYMENT_FAILURE: Partial<Record<PaymentStatus, { label: string; detail: string }>> = {
  expired: { label: 'Pembayaran Kedaluwarsa', detail: 'Batas waktu pembayaran habis' },
  failed: { label: 'Pembayaran Gagal', detail: 'Pembayaran ditolak' },
  cancelled: { label: 'Pembayaran Dibatalkan', detail: 'Pembayaran dibatalkan' },
};

/**
 * Turns the order into the steps shown under "Status Pesanan".
 *
 * A normal order walks the five steps. When it stops early (payment expired
 * or failed, or the order was cancelled) the step where it stopped turns red
 * and the steps after it are dropped, since they will never happen.
 */
function buildTimeline(order: ApiOrder): TimelineStep[] {
  const payment = order.payments[0];
  const paid = payment?.status === 'paid' || payment?.status === 'refunded'
    || ['processing', 'shipped', 'delivered', 'refunded'].includes(order.status);
  const shipped = Boolean(order.shippedAt) || ['shipped', 'delivered', 'refunded'].includes(order.status);
  const delivered = order.status === 'delivered' || order.status === 'refunded';

  // Index of the furthest step the order reached.
  const reached = delivered ? 4 : shipped ? 3 : paid ? 2 : 0;

  const created: Omit<TimelineStep, 'state'> = {
    key: 'created', icon: 'solar:cart-check-linear', label: 'Pesanan Dibuat', detail: formatDate(order.createdAt),
  };
  const paymentStep: Omit<TimelineStep, 'state'> = {
    key: 'payment', icon: 'solar:wallet-money-linear', label: 'Pembayaran Dikonfirmasi',
    detail: paid ? (payment?.paidAt ? formatDate(payment.paidAt) : undefined) : 'Menunggu pembayaran',
  };
  const steps: Omit<TimelineStep, 'state'>[] = [
    created,
    paymentStep,
    {
      key: 'packing', icon: 'solar:box-linear', label: 'Sedang Dikemas',
      detail: paid ? 'Pesanan sedang disiapkan' : 'Menunggu konfirmasi pembayaran',
    },
    {
      key: 'shipping', icon: 'solar:delivery-linear', label: 'Dalam Pengiriman',
      detail: shipped
        ? (order.trackingNumber ? `Resi: ${order.trackingNumber}` : 'Pesanan sedang dalam perjalanan')
        : 'Menunggu pengiriman',
    },
    {
      key: 'delivered', icon: 'solar:check-circle-linear', label: 'Pesanan Diterima',
      detail: delivered ? 'Pesanan telah sampai' : 'Menunggu pengiriman selesai',
    },
  ];

  const paymentFailure = !paid && payment ? PAYMENT_FAILURE[payment.status] : undefined;

  if (paymentFailure) {
    return [
      { ...created, state: 'done' },
      { ...paymentStep, ...paymentFailure, icon: 'solar:close-circle-linear', state: 'failed' },
    ];
  }

  if (order.status === 'cancelled') {
    return [
      ...steps.slice(0, reached + 1).map(step => ({ ...step, state: 'done' as const })),
      {
        key: 'cancelled', icon: 'solar:close-circle-linear', label: 'Pesanan Dibatalkan',
        detail: formatDate(order.updatedAt), state: 'failed',
      },
    ];
  }

  const timeline: TimelineStep[] = steps.map((step, index) => ({
    ...step,
    state: index <= reached ? 'done' : index === reached + 1 ? 'current' : 'upcoming',
  }));

  if (order.status === 'refunded') {
    timeline.push({
      key: 'refunded', icon: 'solar:refresh-linear', label: 'Dana Dikembalikan',
      detail: formatDate(order.updatedAt), state: 'done',
    });
  }

  return timeline;
}

interface TrackingFieldProps {
  orderId: string;
  current: string | null;
  currentCourier: string | null;
  suggestedCourier: string | null;
  shipmentId: string | null;
  domestic: boolean;
  editable: boolean;
  onSaved?: () => void;
}

const courierOptions = domesticCourierCodes.map((id) => ({ id, name: domesticCouriers[id].name }));

function TrackingField({ orderId, current, currentCourier, suggestedCourier, shipmentId, domestic, editable, onSaved }: TrackingFieldProps) {
  const [value, setValue] = useState(current ?? '');
  const [courier, setCourier] = useState(currentCourier ?? suggestedCourier ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const trimmed = value.trim();
  const canSave = trimmed !== '' && (!domestic || courier !== '') &&
    (trimmed !== (current ?? '') || (domestic && courier !== currentCourier));

  const save = async () => {
    if (!canSave || isSaving) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/tracking`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackingNumber: trimmed,
          courier: domestic ? courier : undefined,
          expectedShipmentId: shipmentId,
        }),
      });
      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || 'Gagal menyimpan pengiriman');
        if (response.status === 409) onSaved?.();
        return;
      }
      toast.success('Pengiriman berhasil disimpan');
      onSaved?.();
    } catch {
      toast.error('Gagal menyimpan pengiriman');
    } finally {
      setIsSaving(false);
    }
  };

  const copy = async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current);
      toast.success('Nomor resi disalin');
    } catch {
      toast.error('Gagal menyalin nomor resi');
    }
  };

  const savedCourier = getDomesticCourier(currentCourier);
  if (!editable) {
    return (
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Resi</span>
        {savedCourier && <span className="text-sm font-medium">{domesticCouriers[savedCourier].name}</span>}
        <code className="break-all font-mono text-sm font-medium bg-neutral-100 px-2 py-0.5 rounded">{current}</code>
        <button type="button" onClick={copy} className="text-neutral-400 hover:text-neutral-600 transition-colors" title="Salin">
          <Icon icon="solar:copy-linear" className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-3 mb-6 sm:flex-row sm:flex-wrap sm:items-end" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      {domestic && (
        <Combobox
          label="Kurir"
          options={courierOptions}
          value={courier}
          onChange={setCourier}
          highlightId={suggestedCourier}
          disabled={isSaving}
          className="sm:w-52"
        />
      )}
      <div className="flex-1 min-w-0 sm:min-w-44">
        <FieldLabel htmlFor={`tracking-${orderId}`}>Resi</FieldLabel>
        <div className="relative">
          <input
            id={`tracking-${orderId}`}
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Masukkan nomor resi"
            maxLength={100}
            disabled={isSaving}
            className={cn(baseInputStyles, 'font-mono text-sm placeholder:font-sans', current && 'pr-10')}
          />
          {current && (
            <button
              type="button"
              onClick={copy}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
              title="Salin resi tersimpan"
            >
              <Icon icon="solar:copy-linear" className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      <button
        type="submit"
        disabled={!canSave || isSaving}
        className="px-3 py-2.5 text-sm font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isSaving ? 'Menyimpan…' : 'Simpan'}
      </button>
    </form>
  );
}

export function OrderDetail({ order, onStatusUpdate }: OrderDetailProps) {
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus | null>(null);
  const [isSyncingPayment, setIsSyncingPayment] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  // Keyed by URL so one dead image only replaces itself with the fallback.
  // The functional updater matters: several onError callbacks can fire in the
  // same tick and a `new Set(failedImages)` would drop all but the last.
  const markImageFailed = (imageUrl: string) => {
    setFailedImages(prev => new Set([...prev, imageUrl]));
  };

  if (!order) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center py-16">
        <div className="w-14 h-14 rounded-2xl bg-neutral-100 flex items-center justify-center mb-4">
          <Icon icon="solar:inbox-linear" className="w-6 h-6 text-neutral-400" />
        </div>
        <p className="text-neutral-600 font-medium tracking-tight">Pilih Pesanan</p>
        <p className="text-sm text-neutral-500 mt-1">Pilih pesanan untuk melihat detail</p>
      </div>
    );
  }

  const status = orderStatusConfig[order.status];
  const availableTransitions = VALID_TRANSITIONS[order.status];

  const timeline = buildTimeline(order);
  const canEditTracking = TRACKING_EDITABLE.includes(order.status);

  const handleStatusChange = async (newStatus: OrderStatus) => {
    setUpdatingStatus(newStatus);
    
    try {
      const response = await fetch(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update status');
      }

      toast.success('Status pesanan berhasil diperbarui');
      onStatusUpdate?.();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Gagal memperbarui status pesanan');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleSyncPayment = async () => {
    setIsSyncingPayment(true);
    
    try {
      const response = await fetch(`/api/orders/${order.id}/sync-payment`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to sync payment');
      }

      const result = await response.json();

      if (result.changed) {
        const label = paymentStatusLabel[result.paymentStatus as PaymentStatus]?.label ?? result.paymentStatus;
        toast.success(`Status pembayaran diperbarui: ${label}`);
        onStatusUpdate?.();
      } else {
        toast.info(result.message);
      }
    } catch (error) {
      console.error('Error syncing payment:', error);
      toast.error('Gagal mengecek status pembayaran');
    } finally {
      setIsSyncingPayment(false);
    }
  };

  const buyerCourierLabel = describeShippingMethod(order.shippingMethod);

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6">
      {/* Order Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tighter text-neutral-900">{order.orderNumber}</h2>
          <p className="text-sm text-neutral-500 mt-1">{formatDate(order.createdAt)}</p>
        </div>
        <span className={`text-xs font-medium px-3 py-1.5 rounded-full ${status.color} ${status.bgColor}`}>
          {status.label}
        </span>
      </div>

      {buyerCourierLabel && (
        <p className="mb-4 text-sm text-neutral-600">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Kurir pilihan pembeli</span>{' '}
          <span className="font-medium text-neutral-900">{buyerCourierLabel}</span>
        </p>
      )}

      {/* Tracking number: one field to both read and change it. Hidden when
          the order can't ship (unpaid/cancelled) unless a number already exists. */}
      {(canEditTracking || order.trackingNumber) && (
        <TrackingField
          key={`${order.id}:${order.trackingShipmentId ?? ''}:${order.trackingNumber ?? ''}:${order.shippingMethod ?? ''}`}
          orderId={order.id}
          current={order.trackingNumber}
          currentCourier={getDomesticCourier(order.trackingCourier)}
          suggestedCourier={getDomesticCourier(order.shippingMethod?.split('-')[0])}
          shipmentId={order.trackingShipmentId ?? null}
          domestic={!order.shippingCountryCode || order.shippingCountryCode === 'ID'}
          editable={canEditTracking}
          onSaved={onStatusUpdate}
        />
      )}

      {/* Order timeline */}
      <div className="bg-neutral-50 rounded-2xl p-5 mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-5">Status Pesanan</h3>
        <ol>
          {timeline.map((step, index) => {
            const next = timeline[index + 1];
            const isLast = !next;
            return (
              <li key={step.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center',
                    step.state === 'done' && (step.key === 'delivered' ? 'bg-green-600' : 'bg-neutral-900'),
                    step.state === 'failed' && 'bg-red-50 ring-1 ring-red-200',
                    (step.state === 'current' || step.state === 'upcoming') && 'bg-neutral-200'
                  )}>
                    <Icon icon={step.icon} className={cn(
                      'w-4 h-4',
                      step.state === 'done' && 'text-white',
                      step.state === 'failed' && 'text-red-600',
                      (step.state === 'current' || step.state === 'upcoming') && 'text-neutral-400'
                    )} />
                  </div>
                  {!isLast && (
                    <div className={cn(
                      'w-px h-8',
                      next.state === 'done' ? 'bg-neutral-900' : next.state === 'failed' ? 'bg-red-200' : 'bg-neutral-200'
                    )} />
                  )}
                </div>
                <div className={cn('flex-1', !isLast && 'pb-6')}>
                  <div className="flex items-center gap-3">
                    <p className={cn(
                      'font-medium tracking-tight',
                      step.state === 'done' && 'text-neutral-900',
                      step.state === 'failed' && 'text-red-600',
                      (step.state === 'current' || step.state === 'upcoming') && 'text-neutral-400'
                    )}>
                      {step.label}
                    </p>
                    {step.key === 'payment' && step.state === 'current' && order.status === 'pending_payment' && (
                      <button
                        onClick={handleSyncPayment}
                        disabled={isSyncingPayment}
                        className="px-2 py-0.5 text-xs font-medium text-neutral-500 border border-neutral-300 rounded hover:bg-neutral-50 hover:text-neutral-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        {isSyncingPayment ? (
                          <Icon icon="solar:spinner-line" className="w-3 h-3 animate-spin" />
                        ) : (
                          <Icon icon="solar:refresh-linear" className="w-3 h-3" />
                        )}
                        Cek
                      </button>
                    )}
                  </div>
                  {step.detail && (
                    <p className="text-sm text-neutral-500 mt-0.5">{step.detail}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Grid Layout for Info Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Customer */}
        <div className="bg-neutral-50 rounded-2xl p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">Pelanggan</h3>
          <p className="font-medium tracking-tight text-neutral-900">{order.customer.firstName} {order.customer.lastName}</p>
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <Icon icon="solar:letter-linear" className="w-4 h-4 text-neutral-400" />
              <span className="truncate">{order.customer.email}</span>
            </div>
            {order.customer.phone && (
              <div className="flex items-center gap-2 text-sm text-neutral-600">
                <Icon icon="solar:phone-linear" className="w-4 h-4 text-neutral-400" />
                <span>{formatPhone(order.customer.phone)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Payment */}
        <div className="bg-neutral-50 rounded-2xl p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">Pembayaran</h3>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-500">Status</span>
            <span className={cn(
              'text-sm font-medium',
              paymentStatusLabel[order.payments[0]?.status ?? 'pending']?.className ?? 'text-amber-600'
            )}>
              {paymentStatusLabel[order.payments[0]?.status ?? 'pending']?.label ?? 'Menunggu'}
            </span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm text-neutral-500">Metode</span>
            <span className="text-sm text-neutral-700 capitalize">
              {order.payments[0]?.paymentMethod?.replace('_', ' ') || '-'}
            </span>
          </div>
          {order.payments[0]?.paidAt && (
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-neutral-500">Tanggal</span>
              <span className="text-sm text-neutral-700">{formatDate(order.payments[0].paidAt)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Shipping Address */}
      <div className="bg-neutral-50 rounded-2xl p-5 mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">Alamat Pengiriman</h3>
        <p className="font-medium tracking-tight text-neutral-900">{order.shippingFirstName} {order.shippingLastName}</p>
        <p className="text-sm text-neutral-600 mt-2">
          {order.shippingAddress1}{order.shippingAddress2 && `, ${order.shippingAddress2}`}
        </p>
        <p className="text-sm text-neutral-600">
          {toTitleCase(order.shippingCity)}{order.shippingState && `, ${toTitleCase(order.shippingState)}`} {order.shippingPostalCode}
        </p>
        {order.shippingPhone && (
          <p className="text-sm text-neutral-600 mt-2">{formatPhone(order.shippingPhone, order.shippingCountryCode)}</p>
        )}
      </div>

      {/* Order Items */}
      <div className="bg-neutral-50 rounded-2xl p-5 mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-4">Item Pesanan</h3>
        <div className="space-y-4">
          {order.items.map((item) => {
            // Pulled out of the JSX so the narrowing survives into onError:
            // a property access re-widens inside a closure, a const does not.
            const thumbnailSource = item.product.images?.[0];
            const thumbnail = thumbnailSource && !failedImages.has(thumbnailSource)
              ? productImageUrl(thumbnailSource, 'thumb')
              : undefined;

            return (
            <div key={item.id} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-neutral-100 flex-shrink-0 overflow-hidden relative flex items-center justify-center">
                {thumbnail ? (
                  <Image
                    src={thumbnail}
                    alt={item.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                    onError={() => markImageFailed(thumbnailSource!)}
                  />
                ) : (
                  <Icon icon="solar:box-linear" className="w-5 h-5 text-neutral-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium tracking-tight text-neutral-900 truncate">{item.name}</p>
                <p className="text-sm text-neutral-500">
                  {item.variant?.name && <>{item.variant.name} · </>}Qty: {item.quantity}
                </p>
              </div>
              <p className="text-sm font-medium text-neutral-700">{formatRupiah(item.priceCents * item.quantity, order.currency as 'IDR' | 'USD')}</p>
            </div>
            );
          })}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-neutral-50 rounded-2xl p-5 mb-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-500">Subtotal</span>
            <span className="text-neutral-700">{formatRupiah(order.subtotalCents, order.currency as 'IDR' | 'USD')}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-500">Ongkos Kirim</span>
            <span className="text-neutral-700">{order.shippingCents === 0 ? 'Gratis' : formatRupiah(order.shippingCents, order.currency as 'IDR' | 'USD')}</span>
          </div>
          {order.discountCents > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">Diskon</span>
              <span className="text-green-600">-{formatRupiah(order.discountCents, order.currency as 'IDR' | 'USD')}</span>
            </div>
          )}
          <div className="pt-3 flex items-center justify-between">
            <span className="font-medium tracking-tight text-neutral-900">Total</span>
            <span className="text-lg font-semibold text-neutral-900">{formatRupiah(order.totalCents, order.currency as 'IDR' | 'USD')}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        {/* Primary Actions - Quick buttons based on current status */}
        {availableTransitions.length > 0 && (
          <div className={cn(
            "flex gap-2",
            availableTransitions.length > 2 && "flex-wrap"
          )}>
            {availableTransitions.map((transition) => (
              <button
                key={transition.status}
                onClick={() => handleStatusChange(transition.status)}
                disabled={updatingStatus !== null}
                className={cn(
                  "flex-1 px-4 py-2.5 text-sm font-medium rounded-xl transition-all flex items-center justify-center gap-2",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  // Primary action styling
                  transition.status === 'processing' && "bg-blue-600 text-white hover:bg-blue-700",
                  transition.status === 'shipped' && "bg-amber-500 text-white hover:bg-amber-600",
                  transition.status === 'delivered' && "bg-green-600 text-white hover:bg-green-700",
                  // Destructive actions
                  (transition.status === 'cancelled' || transition.status === 'refunded') && "bg-white text-red-600 border border-red-200 hover:bg-red-50"
                )}
              >
                {updatingStatus === transition.status ? (
                  <Icon icon="solar:spinner-line" className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Icon icon={
                      transition.status === 'processing' ? 'solar:wallet-check-linear' :
                      transition.status === 'shipped' ? 'solar:delivery-linear' :
                      transition.status === 'delivered' ? 'solar:check-circle-linear' :
                      transition.status === 'cancelled' ? 'solar:close-circle-linear' :
                      transition.status === 'refunded' ? 'solar:refresh-linear' :
                      'solar:arrow-right-linear'
                    } className="w-4 h-4" />
                    {transition.label}
                  </>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Secondary Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => window.open(`/print/orders/${order.id}`, '_blank')}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-xl hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
          >
            <Icon icon="solar:printer-linear" className="w-4 h-4" />
            Cetak
          </button>
          <button className="flex-1 px-4 py-2.5 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-xl hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2">
            <Icon icon="solar:copy-linear" className="w-4 h-4" />
            Salin Info
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
