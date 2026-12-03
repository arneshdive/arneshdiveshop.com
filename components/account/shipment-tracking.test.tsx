// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { ShipmentTracking } from './shipment-tracking';
import messages from '@/messages/id.json';
import type { OrderTracking } from '@/lib/shipping/tracking-types';

vi.mock('@iconify/react', () => ({ Icon: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function renderTracking(tracking: OrderTracking) {
  const fetchTracking = vi.fn(async () => Response.json({ tracking }));
  vi.stubGlobal('fetch', fetchTracking);
  render(
    <NextIntlClientProvider locale="id" messages={messages} timeZone="Asia/Jakarta">
      <ShipmentTracking orderId="order-1" trackingNumber="OLD123" courier="jne" shippedAt={null} delivered={false} />
    </NextIntlClientProvider>,
  );
  return fetchTracking;
}

it('uses the replacement courier and resi for both actions and shows the change to the customer', async () => {
  const tracking = {
    courier: 'sicepat', trackingNumber: 'NEW456', state: 'manual',
    snapshot: null, lastUpdatedAt: null,
    changes: [{
      id: 'replacement', previousCourier: 'jne', courier: 'sicepat',
      trackingNumber: 'NEW456', createdAt: '2026-12-03T07:30:00Z',
    }],
  } satisfies OrderTracking;
  const fetchTracking = renderTracking(tracking);
  const copy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);

  expect(await screen.findByText('Kurir diubah dari JNE ke SiCepat')).toBeTruthy();
  expect(screen.queryByText('OLD123')).toBeNull();
  expect(screen.getByRole('link', { name: 'Lacak di Situs Resmi' }).getAttribute('href')).toBe('https://www.sicepat.com/');
  fireEvent.click(screen.getByRole('button', { name: 'Salin nomor resi' }));
  await waitFor(() => expect(copy).toHaveBeenCalledWith('NEW456'));
  expect(fetchTracking).toHaveBeenCalledTimes(1);
});
