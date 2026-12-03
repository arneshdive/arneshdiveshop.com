import { z } from 'zod';
import type { TrackingEvent, TrackingEventKind, TrackingSnapshot } from './tracking-types';

const textField = z.string().trim().nullish().catch(null);

const manifest = z.object({
  meta: z.object({ code: z.coerce.number() }),
  data: z.object({
    delivered: z.boolean().nullish().catch(null),
    summary: z.object({
      courier_code: z.string().trim().min(1),
      waybill_number: z.string().trim().min(1),
      status: textField,
    }),
    delivery_status: z.object({ status: textField }).nullish().catch(null),
    manifest: z.array(z.object({
      manifest_code: textField,
      manifest_description: textField,
      manifest_date: textField,
      manifest_time: textField,
      city_name: textField,
    }).nullable().catch(null)).nullish().catch(null),
  }).nullish(),
});

function eventKind(value: string): TrackingEventKind {
  const status = value.toUpperCase().replaceAll('_', ' ');
  if (/UNDELIVERED|NOT DELIVERED|DELIVERY (FAILED|ATTEMPT|EXCEPTION)|GAGAL|ON HOLD|PROBLEM|EXCEPTION|RETURN TO|RETUR/.test(status)) {
    if (/RETURNED|DIKEMBALIKAN (KE|KPD)/.test(status)) return 'returned';
    return 'exception';
  }
  if (/\bRETURNED\b|KEMBALI KE PENGIRIM/.test(status)) return 'returned';
  if (/\bDELIVERED\b|DITERIMA (OLEH|PENERIMA)|POD ENTRY|^POD$|^DLV$/.test(status)) return 'delivered';
  if (/OUT FOR DELIVERY|WITH DELIVERY COURIER|ON DELIVERY|DELIVERY COURIER|SEDANG DIANTAR|DIBAWA KURIR|^OFD$/.test(status)) return 'outForDelivery';
  if (/AWAITING|BOOKING|LABEL CREATED|MENUNGGU|PICKUP REQUEST/.test(status)) return 'waiting';
  if (/PICKED UP|PICK UP|PICKUP|SHIPMENT RECEIVED|MANIFESTED|DIJEMPUT/.test(status)) return 'pickedUp';
  if (/DEPART|BERANGKAT|LEAVING/.test(status)) return 'departed';
  if (/ARRIV|TIBA|RECEIVED AT/.test(status)) return 'arrived';
  if (/ON PROCESS|IN TRANSIT|DALAM PERJALANAN|ON PROGRESS/.test(status)) return 'inTransit';
  return 'scan';
}

function eventStamp(event: TrackingEvent): string {
  return event.date ? `${event.date}T${event.time ?? ''}` : '';
}

export function parseTrackingManifest(
  payload: unknown,
  courier: string,
  trackingNumber: string,
): TrackingSnapshot | 'pending' | 'unavailable' {
  const parsed = manifest.safeParse(payload);
  if (!parsed.success) return 'unavailable';
  const { meta, data } = parsed.data;
  if (meta.code === 404) return 'pending';
  if (meta.code !== 200 || !data) return 'unavailable';
  if (
    data.summary.courier_code.toLowerCase() !== courier ||
    data.summary.waybill_number.toUpperCase() !== trackingNumber.toUpperCase()
  ) return 'unavailable';

  const events = new Map<string, TrackingEvent>();
  for (const item of data.manifest ?? []) {
    if (!item || !(item.manifest_code || item.manifest_description || item.manifest_date)) continue;
    const kind = eventKind(item.manifest_description || item.manifest_code || '');
    const date = item.manifest_date?.match(/^\d{4}-\d{2}-\d{2}$/)?.[0] ?? null;
    const time = item.manifest_time?.match(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/)?.[0] ?? null;
    const city = item.city_name?.slice(0, 100) || null;
    const event = { kind, date, time, city };
    events.set(JSON.stringify(event), event);
  }

  const sorted = [...events.values()].sort((a, b) => eventStamp(b).localeCompare(eventStamp(a)));
  const latest = sorted[0]?.kind;
  const summary = eventKind(data.delivery_status?.status || data.summary.status || '');
  if (data.delivered || summary === 'delivered' || latest === 'delivered') {
    return { status: 'delivered', events: sorted };
  }
  if (summary === 'returned' || latest === 'returned') return { status: 'returned', events: sorted };
  if (latest === 'exception' || latest === 'outForDelivery') return { status: latest, events: sorted };
  if (summary === 'exception' || summary === 'outForDelivery') return { status: summary, events: sorted };
  if (sorted.length === 0 || (latest === 'waiting' && sorted.every((event) => event.kind === 'waiting'))) {
    return { status: 'waiting', events: sorted };
  }
  return { status: 'inTransit', events: sorted };
}
