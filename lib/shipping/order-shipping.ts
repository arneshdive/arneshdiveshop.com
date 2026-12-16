/**
 * What an order's shipping looks like to people: courier, service, estimate and
 * weight. Reads the snapshot taken at checkout; orders from before the snapshot
 * fall back to what can still be worked out, and say so (`weightIsEstimate`).
 */

import { SERVICE_INFO } from '@/lib/rajaongkir/service-names';
import { domesticCouriers, getDomesticCourier } from './couriers';
import { billableKg, DEFAULT_PRODUCT_WEIGHT_GRAMS } from './weight';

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
    product?: { weightGrams?: number | null } | null;
  }[];
}

export interface OrderShippingLine {
  name: string;
  quantity: number;
  unitGrams: number;
  totalGrams: number;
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
  totalGrams: number;
  billableKg: number;
  /** True for orders made before the weight snapshot: worked out from today's catalog. */
  weightIsEstimate: boolean;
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

  const snapshotted = order.items.length > 0 && order.items.every((item) => item.weightGrams != null);
  const lines = order.items.map((item) => {
    const unitGrams = item.weightGrams ?? item.product?.weightGrams ?? DEFAULT_PRODUCT_WEIGHT_GRAMS;
    return { name: item.name, quantity: item.quantity, unitGrams, totalGrams: unitGrams * item.quantity };
  });
  const summed = lines.reduce((total, line) => total + line.totalGrams, 0);
  const totalGrams = order.shippingWeightGrams ?? summed;

  return {
    courierName,
    service,
    serviceName,
    etd: order.shippingEtd ?? null,
    lines,
    totalGrams,
    billableKg: billableKg(totalGrams),
    weightIsEstimate: order.shippingWeightGrams == null || !snapshotted,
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

