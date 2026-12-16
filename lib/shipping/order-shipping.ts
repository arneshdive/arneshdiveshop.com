/**
 * What an order's shipping looks like to people: courier, service, estimate and
 * weight. Reads the snapshot taken at checkout. Orders from before the snapshot
 * keep their courier and service (recovered from `shippingMethod`) but have no
 * weight: it is never re-derived from today's catalog (`weightKnown`).
 */

import { SERVICE_INFO } from '@/lib/rajaongkir/service-names';
import { domesticCouriers, getDomesticCourier } from './couriers';
import { billableKg } from './weight';

export interface OrderShippingSource {
  shippingMethod?: string | null;
  shippingWeightGrams?: number | null;
  shippingService?: string | null;
  shippingServiceName?: string | null;
  shippingEtd?: string | null;
  items: {
    name: string;
    quantity: number;
    weightGrams?: number | null;
  }[];
}

export interface OrderShippingLine {
  name: string;
  quantity: number;
  /** null when the order has no weight snapshot. */
  unitGrams: number | null;
  totalGrams: number | null;
}

export interface OrderShippingInfo {
  /** "JNE", "J&T Express", "FEDEX"... null when the order has no method. */
  courierName: string | null;
  /** Service code, e.g. "REG". */
  service: string | null;
  /** Human service name, e.g. "Reguler". */
  serviceName: string | null;
  etd: string | null;
  lines: OrderShippingLine[];
  /** null for orders made before the weight snapshot existed. */
  totalGrams: number | null;
  billableKg: number | null;
  /**
   * False for orders made before the weight snapshot. Their real weight is not
   * recoverable: today's catalog weight may have been edited since (a product
   * once saved at 500 g and later corrected to 3 kg would otherwise rewrite
   * what the customer was charged for), so none is shown.
   */
  weightKnown: boolean;
}

export function getOrderShipping(order: OrderShippingSource): OrderShippingInfo {
  const [code = '', ...rest] = (order.shippingMethod ?? '').trim().split('-');
  const hasMethod = Boolean(code);
  const domestic = getDomesticCourier(code);
  const courierName = !hasMethod ? null : domestic ? domesticCouriers[domestic].name : code.toUpperCase();

  // Orders before the snapshot only have "jne-reg": recover the code, and the
  // name from the static service table when it knows it.
  const legacyService = rest.join('-').toUpperCase() || null;
  const service = order.shippingService ?? legacyService;
  const serviceName = order.shippingServiceName
    ?? (service ? SERVICE_INFO[`${code.toLowerCase()}_${service}`]?.name ?? null : null);

  const weightKnown = order.shippingWeightGrams != null
    && order.items.length > 0
    && order.items.every((item) => item.weightGrams != null);
  const lines = order.items.map((item): OrderShippingLine => {
    const unitGrams = weightKnown ? item.weightGrams ?? null : null;
    return { name: item.name, quantity: item.quantity, unitGrams, totalGrams: unitGrams == null ? null : unitGrams * item.quantity };
  });
  const totalGrams = weightKnown ? order.shippingWeightGrams ?? null : null;

  return {
    courierName,
    service,
    serviceName,
    etd: order.shippingEtd ?? null,
    lines,
    totalGrams,
    billableKg: totalGrams == null ? null : billableKg(totalGrams),
    weightKnown,
  };
}

/** "350 g", "1,85 kg": grams under a kilo stay grams. */
export function formatWeight(grams: number, locale = 'id-ID'): string {
  const number = (value: number, maximumFractionDigits: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value);
  return grams < 1000 ? `${number(grams, 0)} g` : `${number(grams / 1000, 2)} kg`;
}

/** "JNE REG": the one-line name used in summaries and emails. */
export function shippingTitle(info: Pick<OrderShippingInfo, 'courierName' | 'serviceName' | 'service'>): string | null {
  if (!info.courierName) return null;
  return [info.courierName, info.serviceName ?? info.service].filter(Boolean).join(' ');
}

