// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('@iconify/react', () => ({ Icon: () => null }));
vi.mock('next/image', () => ({ default: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import { OrderDetail } from './order-detail';

type Props = Parameters<typeof OrderDetail>[0];
type Order = NonNullable<Props['order']>;

function makeOrder(overrides: Partial<Order> = {}, paymentStatus: Order['payments'][number]['status'] = 'pending'): Order {
  return {
    id: 'o1', orderNumber: 'ARD-2026-0007', status: 'pending_payment',
    trackingNumber: null, shippedAt: null,
    subtotalCents: 100, shippingCents: 0, taxCents: 0, discountCents: 0, totalCents: 100, currency: 'IDR',
    createdAt: '2026-11-19T00:00:00Z', updatedAt: '2026-11-20T00:00:00Z',
    shippingFirstName: 'A', shippingLastName: 'B', shippingPhone: null,
    shippingAddress1: 'Jl. X', shippingAddress2: null, shippingCity: 'Jakarta', shippingState: null,
    shippingPostalCode: '10000', shippingCountry: 'ID', notes: null,
    customer: { id: 'c1', email: 'a@b.c', firstName: 'A', lastName: 'B', phone: null },
    items: [],
    payments: [{
      id: 'p1', status: paymentStatus, amountCents: 100, provider: 'midtrans',
      paymentMethod: 'bank_transfer', paidAt: paymentStatus === 'paid' ? '2026-11-19T01:00:00Z' : null,
    }],
    ...overrides,
  };
}

afterEach(cleanup);

describe('OrderDetail timeline', () => {
  it('titles the timeline "Status Pesanan"', () => {
    render(<OrderDetail order={makeOrder()} />);
    expect(screen.getByText('Status Pesanan')).toBeTruthy();
    expect(screen.queryByText('Status Pengiriman')).toBeNull();
  });

  it('ends at a red "Pembayaran Kedaluwarsa" step when payment expired', () => {
    render(<OrderDetail order={makeOrder({ status: 'cancelled' }, 'expired')} />);
    expect(screen.getByText('Pembayaran Kedaluwarsa')).toBeTruthy();
    expect(screen.queryByText('Pembayaran Dikonfirmasi')).toBeNull();
    expect(screen.queryByText('Sedang Dikemas')).toBeNull();
    expect(screen.queryByText('Menunggu pembayaran')).toBeNull();
  });

  it('shows the full upcoming flow while waiting for payment', () => {
    render(<OrderDetail order={makeOrder()} />);
    expect(screen.getByText('Menunggu pembayaran')).toBeTruthy();
    expect(screen.getByText('Pesanan Diterima')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Cek/ })).toBeTruthy();
  });

  it('keeps reached steps and adds "Pesanan Dibatalkan" when cancelled after payment', () => {
    render(<OrderDetail order={makeOrder({ status: 'cancelled' }, 'paid')} />);
    expect(screen.getByText('Sedang Dikemas')).toBeTruthy();
    expect(screen.getByText('Pesanan Dibatalkan')).toBeTruthy();
    expect(screen.queryByText('Dalam Pengiriman')).toBeNull();
  });

  it('adds "Dana Dikembalikan" after a delivered order is refunded', () => {
    render(<OrderDetail order={makeOrder({ status: 'refunded', shippedAt: '2026-11-20T00:00:00Z', deliveredAt: '2026-11-22T00:00:00Z' }, 'refunded')} />);
    expect(screen.getByText('Pesanan Diterima')).toBeTruthy();
    expect(screen.getByText('Dana Dikembalikan')).toBeTruthy();
  });

  it('does not claim the parcel arrived when a refund came before shipping', () => {
    render(<OrderDetail order={makeOrder({ status: 'refunded' }, 'refunded')} />);
    expect(screen.queryByText('Pesanan Diterima')).toBeNull();
    expect(screen.queryByText('Dalam Pengiriman')).toBeNull();
    expect(screen.getByText('Dana Dikembalikan')).toBeTruthy();
  });
});

describe('OrderDetail tracking field', () => {
  it('is hidden for unpaid and cancelled orders without a number', () => {
    render(<OrderDetail order={makeOrder({ status: 'cancelled' }, 'expired')} />);
    expect(screen.queryByLabelText('Resi')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Simpan' })).toBeNull();
  });

  it('is one prefilled input for paid orders', () => {
    render(<OrderDetail order={makeOrder({ status: 'shipped', trackingNumber: 'JNE123' }, 'paid')} />);
    const input = screen.getByLabelText('Resi') as HTMLInputElement;
    expect(input.value).toBe('JNE123');
    expect((screen.getByRole('button', { name: 'Simpan' }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByText('Belum ada')).toBeNull();
  });

  it('is read-only on a cancelled order that already has a number', () => {
    render(<OrderDetail order={makeOrder({ status: 'cancelled', trackingNumber: 'JNE123' }, 'paid')} />);
    expect(screen.getByText('JNE123', { selector: 'code' })).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('submits the replacement courier and resi together against the current shipment', async () => {
    const shipmentId = 'c2d53d06-8ab3-4e72-9427-e6a1ef47bef4';
    const fetchTracking = vi.fn(async () => Response.json({}));
    vi.stubGlobal('fetch', fetchTracking);
    try {
      render(<OrderDetail order={makeOrder({
        status: 'shipped', trackingNumber: 'JNE123', trackingCourier: 'jne', trackingShipmentId: shipmentId,
      }, 'paid')} />);

      fireEvent.focus(screen.getByLabelText('Kurir'));
      fireEvent.change(screen.getByLabelText('Kurir'), { target: { value: 'sice' } });
      fireEvent.click(screen.getByRole('option', { name: 'SiCepat' }));
      fireEvent.change(screen.getByLabelText('Resi'), { target: { value: '00123' } });
      fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));

      await waitFor(() => expect(fetchTracking).toHaveBeenCalledWith('/api/orders/o1/tracking', expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ trackingNumber: '00123', courier: 'sicepat', expectedShipmentId: shipmentId }),
      })));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('shows the courier the buyer picked and flags it in the dropdown', () => {
    render(<OrderDetail order={makeOrder({ status: 'processing', shippingMethod: 'jnt-ez' }, 'paid')} />);
    expect(screen.getByText('Kurir pilihan pembeli').nextElementSibling?.textContent).toBe('J&T Express');
    expect(screen.getByText('Layanan').nextElementSibling?.textContent).toBe('Express (EZ)');
    fireEvent.focus(screen.getByLabelText('Kurir'));
    const flagged = screen.getByRole('option', { name: /J&T Express/ });
    expect(flagged.textContent).toContain('Pilihan pembeli');
    expect(screen.getByRole('option', { name: /JNE/ }).textContent).not.toContain('Pilihan pembeli');
  });

  it('shows the snapshotted service, estimate and weight, and unfolds the cost breakdown', () => {
    render(<OrderDetail order={makeOrder({
      status: 'processing', shippingMethod: 'jne-reg', shippingCents: 2200000,
      shippingWeightGrams: 1850, shippingService: 'REG', shippingServiceName: 'Reguler', shippingEtd: '1-2 hari',
      items: [
        { id: 'i1', productId: 'p1', variantId: null, name: 'Masker', quantity: 1, priceCents: 1, weightGrams: 350, product: { id: 'p1', name: 'Masker', slug: 'm', images: null }, variant: null },
        { id: 'i2', productId: 'p2', variantId: null, name: 'Fin', quantity: 1, priceCents: 1, weightGrams: 1200, product: { id: 'p2', name: 'Fin', slug: 'f', images: null }, variant: null },
        { id: 'i3', productId: 'p3', variantId: null, name: 'Snorkel', quantity: 1, priceCents: 1, weightGrams: 300, product: { id: 'p3', name: 'Snorkel', slug: 's', images: null }, variant: null },
      ],
    }, 'paid')} />);
    expect(screen.getByText('Reguler (REG)')).toBeTruthy();
    expect(screen.getByText('1-2 hari')).toBeTruthy();
    expect(screen.getByText('1,85 kg')).toBeTruthy();
    expect(screen.queryByText('Rincian ongkir')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Lihat rincian ongkir' }));
    expect(screen.getByText('Rincian ongkir')).toBeTruthy();
    expect(screen.getByText('Dibulatkan ke atas (kurir menagih per kg)').nextElementSibling?.textContent).toBe('2 kg');
    expect(screen.getByText(/Setara per kg/)).toBeTruthy();
    expect(screen.queryByText(/dibuat sebelum berat disimpan/)).toBeNull();
  });

  it('shows no weight for an order from before the snapshot, however the catalog reads now', () => {
    render(<OrderDetail order={makeOrder({
      status: 'processing', shippingMethod: 'jne-yes', shippingCents: 9600000,
      // The fin was 500 g when ordered and is 3 kg in the catalog now.
      items: [{ id: 'i1', productId: 'p1', variantId: null, name: 'Long Fins', quantity: 1, priceCents: 1, product: { id: 'p1', name: 'Long Fins', slug: 'f', images: null, weightGrams: 3000 }, variant: null }],
    }, 'paid')} />);
    expect(screen.getByText('Tidak tercatat')).toBeTruthy();
    expect(screen.queryByText(/3 kg|3\.000/)).toBeNull();
    expect(screen.queryByText(/· 3 kg/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Lihat rincian ongkir' }));
    expect(screen.getByText(/tidak tercatat/)).toBeTruthy();
    expect(screen.queryByText('Total berat')).toBeNull();
    expect(screen.queryByText(/Setara per kg/)).toBeNull();
    expect(screen.getByText(/Tarif dari kurir: JNE/)).toBeTruthy();
  });

  it('leaves the per-kg figure out for free shipping and international orders', () => {
    const { unmount } = render(<OrderDetail order={makeOrder({ status: 'processing', shippingMethod: 'jne-reg', shippingCents: 0 }, 'paid')} />);
    fireEvent.click(screen.getByRole('button', { name: 'Lihat rincian ongkir' }));
    expect(screen.queryByText(/Setara per kg/)).toBeNull();
    unmount();

    render(<OrderDetail order={makeOrder({ status: 'processing', shippingMethod: 'fedex-priority', shippingCents: 5000, currency: 'USD', shippingCountryCode: 'SG' }, 'paid')} />);
    fireEvent.click(screen.getByRole('button', { name: 'Lihat rincian ongkir' }));
    expect(screen.queryByText(/Setara per kg/)).toBeNull();
    expect(screen.queryByText(/Dibulatkan ke atas/)).toBeNull();
  });
});
