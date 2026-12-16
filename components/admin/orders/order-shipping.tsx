'use client';

import { useId, useState } from 'react';
import { Icon } from '@iconify/react';
import { formatRupiah } from '@/lib/utils/format';
import { formatWeight, getOrderShipping, shippingTitle, type OrderShippingSource } from '@/lib/shipping/order-shipping';

type Currency = 'IDR' | 'USD';

interface ShippingOrder extends OrderShippingSource {
  shippingCents: number;
  currency: string;
  shippingCountryCode?: string | null;
}

const labelClass = 'text-neutral-500';

/** The "Pengiriman" card: what the buyer picked at checkout, and the weight it was quoted on. */
export function ShippingCard({ order }: { order: ShippingOrder }) {
  const info = getOrderShipping(order);

  return (
    <div className="bg-neutral-50 rounded-2xl p-5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">Pengiriman</h3>
      <dl className="space-y-2 text-sm">
        <div className="flex items-start justify-between gap-4">
          <dt className={labelClass}>Kurir pilihan pembeli</dt>
          <dd className="font-medium text-neutral-900 text-right">{info.courierName ?? '-'}</dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className={labelClass}>Layanan</dt>
          <dd className="font-medium text-neutral-900 text-right">
            {info.serviceName ? `${info.serviceName}${info.service && info.service !== info.serviceName ? ` (${info.service})` : ''}` : info.service ?? '-'}
          </dd>
        </div>
        {info.etd && (
          <div className="flex items-start justify-between gap-4">
            <dt className={labelClass}>Estimasi</dt>
            <dd className="text-neutral-700 text-right">{info.etd}</dd>
          </div>
        )}
        <div className="flex items-start justify-between gap-4">
          <dt className={labelClass}>Berat paket</dt>
          <dd className="font-medium text-neutral-900 text-right">
            {info.totalGrams == null ? <span className="font-normal text-neutral-500">Tidak tercatat</span> : formatWeight(info.totalGrams)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** The "Ongkos Kirim" row with an (i) that opens how the figure came about. */
export function ShippingCostRow({ order }: { order: ShippingOrder }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const info = getOrderShipping(order);
  const currency = order.currency as Currency;
  const international = Boolean(order.shippingCountryCode) && order.shippingCountryCode !== 'ID';
  const free = order.shippingCents === 0;
  const perKgCents = info.billableKg ? Math.round(order.shippingCents / info.billableKg) : 0;
  const title = shippingTitle(info);

  return (
    <>
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1 text-neutral-500">
          Ongkos Kirim
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label="Lihat rincian ongkir"
            className="-my-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-sky-700 hover:bg-neutral-100 transition-colors"
          >
            <Icon icon="solar:info-circle-linear" className="w-[18px] h-[18px]" />
          </button>
        </span>
        <span className="text-neutral-700">{free ? 'Gratis' : formatRupiah(order.shippingCents, currency)}</span>
      </div>

      {open && (
        <div id={panelId} className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2.5 text-[13px]">
          <p className="font-semibold text-neutral-900">Rincian ongkir</p>
          {!info.weightKnown ? null : info.lines.length === 0 ? (
            <p className="text-neutral-500">Tidak ada data item.</p>
          ) : (
            <ul className="space-y-1.5 text-neutral-600">
              {info.lines.map((line, index) => (
                <li key={`${line.name}-${index}`} className="flex justify-between gap-4">
                  <span>{line.name}: {formatWeight(line.unitGrams ?? 0)} × {line.quantity}</span>
                  <span className="shrink-0">{formatWeight(line.totalGrams ?? 0)}</span>
                </li>
              ))}
            </ul>
          )}
          {info.totalGrams != null && (
            <div className="flex justify-between gap-4 border-t border-neutral-200 pt-2.5">
              <span className="text-neutral-600">Total berat</span>
              <strong className="font-semibold">{info.totalGrams.toLocaleString('id-ID')} g = {formatWeight(info.totalGrams)}</strong>
            </div>
          )}
          {!international && info.billableKg != null && (
            <div className="flex justify-between gap-4">
              <span className="text-neutral-600">Dibulatkan ke atas (kurir menagih per kg)</span>
              <strong className="font-semibold">{info.billableKg} kg</strong>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-neutral-600">Tarif dari kurir{title ? `: ${title}` : ''}</span>
            <strong className="font-semibold">{free ? 'Gratis' : formatRupiah(order.shippingCents, currency)}</strong>
          </div>
          {!international && !free && info.billableKg != null && (
            <div className="flex justify-between gap-4 text-neutral-500">
              <span>Setara per kg (ongkir ÷ {info.billableKg} kg)</span>
              <span>{formatRupiah(perKgCents, currency)} / kg</span>
            </div>
          )}
          <p className="text-xs leading-relaxed text-neutral-500">
            {international
              ? 'Tarif dari kurir untuk berat total di atas. Pembulatan per kg mengikuti kurir dan tidak ditampilkan di sini.'
              : 'Tarif per kg adalah turunan dari ongkir, bukan tarif resmi: RajaOngkir hanya mengembalikan total ongkir.'}
            {info.weightKnown
              ? ' Berat diambil saat pesanan dibuat, jadi tidak berubah kalau berat produk diedit kemudian.'
              : ' Berat pesanan ini tidak tercatat (dibuat sebelum berat disimpan), jadi tidak ditampilkan: berat produk sekarang bisa sudah berbeda dari saat pesanan dibuat.'}
          </p>
        </div>
      )}
    </>
  );
}
