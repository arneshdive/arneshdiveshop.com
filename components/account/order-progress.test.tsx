// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OrderProgress } from './order-progress';
import messages from '@/messages/id.json';
import en from '@/messages/en.json';

vi.mock('@iconify/react', () => ({ Icon: () => null }));
afterEach(cleanup);

const created = '2026-12-16T02:41:00Z';

function show(order: Parameters<typeof OrderProgress>[0]['order'], payment: Parameters<typeof OrderProgress>[0]['payment'], locale: 'id' | 'en' = 'id') {
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'id' ? messages : en} timeZone="Asia/Jakarta">
      <OrderProgress order={order} payment={payment} />
    </NextIntlClientProvider>,
  );
}

describe('OrderProgress', () => {
  it('marks the next step as current while waiting for payment', () => {
    show({ status: 'pending_payment', createdAt: created }, { status: 'pending' });
    expect(screen.getByText('Menunggu pembayaran')).toBeTruthy();
    const current = screen.getAllByRole('listitem').filter((li) => li.getAttribute('aria-current') === 'step');
    expect(current).toHaveLength(1);
    expect(current[0]!.textContent).toContain('Pembayaran Dikonfirmasi');
  });

  it('shows the resi on the shipping step, and no "null" when there is none', () => {
    show({ status: 'shipped', createdAt: created, trackingNumber: 'CGK123' }, { status: 'paid' });
    expect(screen.getByText('Resi: CGK123')).toBeTruthy();
    cleanup();
    show({ status: 'shipped', createdAt: created }, { status: 'paid' });
    expect(screen.getByText('Pesanan sedang dalam perjalanan')).toBeTruthy();
    expect(document.body.textContent).not.toContain('null');
  });

  it('stops at an expired payment with its own wording', () => {
    show({ status: 'cancelled', createdAt: created }, { status: 'expired' });
    expect(screen.getByText('Pembayaran Kedaluwarsa')).toBeTruthy();
    expect(screen.queryByText('Sedang Dikemas')).toBeNull();
  });

  it('shows a refund before shipping without claiming delivery', () => {
    show({ status: 'refunded', createdAt: created }, { status: 'refunded' });
    expect(screen.getByText('Dana Dikembalikan')).toBeTruthy();
    expect(screen.queryByText('Pesanan Diterima')).toBeNull();
  });

  it('omits the date line when the order does not record one', () => {
    show({ status: 'processing', createdAt: created }, { status: 'paid', paidAt: null });
    expect(screen.getByText('Pembayaran Dikonfirmasi').parentElement!.querySelectorAll('p')).toHaveLength(1);
  });

  it('renders in another language', () => {
    show({ status: 'processing', createdAt: created }, { status: 'paid' }, 'en');
    expect(screen.getByText('Payment Confirmed')).toBeTruthy();
    expect(screen.getByText('Your order is being prepared')).toBeTruthy();
  });
});
