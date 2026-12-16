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

  it('adds "Dana Dikembalikan" for refunded orders', () => {
    render(<OrderDetail order={makeOrder({ status: 'refunded' }, 'refunded')} />);
    expect(screen.getByText('Pesanan Diterima')).toBeTruthy();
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
    expect(screen.getByText('J&T Express EZ')).toBeTruthy();
    fireEvent.focus(screen.getByLabelText('Kurir'));
    const flagged = screen.getByRole('option', { name: /J&T Express/ });
    expect(flagged.textContent).toContain('Pilihan pembeli');
    expect(screen.getByRole('option', { name: /JNE/ }).textContent).not.toContain('Pilihan pembeli');
  });
});
