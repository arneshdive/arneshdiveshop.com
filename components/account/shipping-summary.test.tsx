// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { ShippingSummary } from './shipping-summary';
import { ShippingDetailsCard } from './shipping-details-card';
import messages from '@/messages/id.json';

vi.mock('@iconify/react', () => ({ Icon: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const withIntl = (ui: React.ReactNode) => (
  <NextIntlClientProvider locale="id" messages={messages} timeZone="Asia/Jakarta">{ui}</NextIntlClientProvider>
);
const order = {
  shippingMethod: 'jne-reg', shippingWeightGrams: 1850, shippingService: 'REG', shippingServiceName: 'Reguler', shippingEtd: '1-2 hari',
  items: [{ name: 'Masker', quantity: 1, weightGrams: 1850 }],
};

it('links to the shipping page and copies the resi', async () => {
  const writeText = vi.fn(async () => undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  render(withIntl(<ShippingSummary orderId="o1" order={order} trackingNumber="CGK123" />));
  expect(screen.getByText('JNE Reguler')).toBeTruthy();
  expect(screen.getByRole('link', { name: /Lihat detail pengiriman/ }).getAttribute('href')).toBe('/account/orders/o1/pengiriman');
  fireEvent.click(screen.getByRole('button', { name: 'Salin nomor resi' }));
  await waitFor(() => expect(writeText).toHaveBeenCalledWith('CGK123'));
});

it('explains when there is no resi yet', () => {
  render(withIntl(<ShippingSummary orderId="o1" order={order} trackingNumber={null} />));
  expect(screen.getByText('Nomor resi akan tersedia setelah pesanan dikirim.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Salin nomor resi' })).toBeNull();
});

it('shows service, estimate and weight', () => {
  render(withIntl(<ShippingDetailsCard order={order} />));
  expect(screen.getByText('Reguler (REG)')).toBeTruthy();
  expect(screen.getByText('1-2 hari')).toBeTruthy();
  expect(screen.getByText('1,85 kg')).toBeTruthy();
});

it('says the weight is not recorded for an order from before weights were saved', () => {
  render(withIntl(<ShippingDetailsCard order={{ shippingMethod: 'jne-reg', items: [{ name: 'A', quantity: 1 }] }} />));
  expect(screen.getByText('Tidak tercatat')).toBeTruthy();
  expect(screen.queryByText(/kg|\d+ g$/)).toBeNull();
});

it('copes with an order that has no shipping method', () => {
  render(withIntl(<ShippingDetailsCard order={{ shippingMethod: null, items: [] }} />));
  expect(screen.getByText('Belum ada informasi kurir.')).toBeTruthy();
});
