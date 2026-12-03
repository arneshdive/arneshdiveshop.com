// @vitest-environment happy-dom
/**
 * Admin list → detail behaviour:
 *  - Pesanan auto-selects the first order, and remembers the last one opened.
 *  - Pengguna / Merek / Kategori open the right drawer by clicking a row
 *    (no per-row action buttons any more).
 */
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(''),
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
  useParams: () => ({}),
  usePathname: () => '/admin',
}));
vi.mock('@iconify/react', () => ({ Icon: () => null }));
vi.mock('next/image', () => ({ default: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import OrdersPage from './orders/page';
import BrandsPage from './brands/page';
import CategoriesPage from './categories/page';
import UsersPage from './users/page';

function order(id: string, number: string, first: string) {
  return {
    id, orderNumber: number, status: 'processing', trackingNumber: null, shippedAt: null,
    subtotalCents: 100, shippingCents: 0, taxCents: 0, discountCents: 0, totalCents: 100, currency: 'IDR',
    createdAt: '2026-11-19T00:00:00Z', updatedAt: '2026-11-19T00:00:00Z',
    shippingFirstName: first, shippingLastName: 'X', shippingPhone: null,
    shippingAddress1: 'Jl. X', shippingAddress2: null, shippingCity: 'Jakarta', shippingState: null,
    shippingPostalCode: '10000', shippingCountry: 'ID', notes: null,
    customer: { id: `c-${id}`, email: `${first}@x.id`, firstName: first, lastName: 'X', phone: null },
    items: [],
    payments: [{ id: `p-${id}`, status: 'paid', amountCents: 100, provider: 'midtrans', paymentMethod: null, paidAt: '2026-11-19T01:00:00Z' }],
  };
}

const ORDERS = [order('o1', 'ARD-0001', 'Ani'), order('o2', 'ARD-0002', 'Budi')];

const routes: Record<string, unknown> = {
  '/api/orders': { orders: ORDERS, total: 2, page: 1, pageSize: 20, totalPages: 1 },
  '/api/brands': {
    brands: [{ id: 'b1', name: 'Mares', slug: 'mares', description: 'Italia', logoUrl: null }],
    pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
  },
  '/api/categories': {
    categories: [
      { id: 'k1', name: 'Fins', slug: 'fins', description: null, productCount: 3 },
      { id: 'k2', name: 'Masks', slug: 'masks', description: null, productCount: 0 },
    ],
    pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
  },
  '/api/users?': {
    users: [{ id: 'u1', name: 'Hanif', email: 'hanif@x.id', role: 'customer', emailVerified: true, blockedAt: null, createdAt: '2026-11-01T00:00:00Z' }],
    pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
  },
  '/api/users/u1': {
    user: {
      id: 'u1', name: 'Hanif', email: 'hanif@x.id', role: 'customer', emailVerified: true, blockedAt: null,
      createdAt: '2026-11-01T00:00:00Z', lastLoginAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      customer: {
        id: 'c1', phone: null, totalSpentCents: 78100000, orderCount: 12,
        addresses: [{ id: 'a1', firstName: 'Hanif', lastName: 'Y', address1: 'Jl. Laut 1', address2: null, rajaongkirCityName: 'Denpasar', rajaongkirCity: null, rajaongkirProvince: 'Bali', rajaongkirPostalCode: '80227', isDefault: true }],
        orders: [{ id: 'o9', orderNumber: 'ARD-0009', status: 'delivered', totalCents: 78100000, currency: 'IDR', createdAt: '2026-11-19T00:00:00Z' }],
      },
    },
  },
};

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  window.sessionStorage.clear();
  fetchMock = vi.fn(async (url: string) => {
    const key = Object.keys(routes)
      .sort((a, b) => b.length - a.length)
      .find((k) => url.startsWith(k));
    return { ok: true, json: async () => (key ? routes[key] : {}) };
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderPage(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const detailHeading = () => screen.getByRole('heading', { level: 2 });

describe('Pesanan selection', () => {
  it('auto-selects the first order on first visit', async () => {
    renderPage(<OrdersPage />);
    await waitFor(() => expect(detailHeading().textContent).toBe('ARD-0001'));
  });

  it('remembers the last opened order across visits', async () => {
    const first = renderPage(<OrdersPage />);
    await waitFor(() => expect(detailHeading().textContent).toBe('ARD-0001'));
    fireEvent.click(screen.getByText('ARD-0002'));
    await waitFor(() => expect(detailHeading().textContent).toBe('ARD-0002'));
    first.unmount();

    renderPage(<OrdersPage />);
    await waitFor(() => expect(detailHeading().textContent).toBe('ARD-0002'));
  });

  it('falls back to the first order when the remembered one is gone', async () => {
    window.sessionStorage.setItem('admin:orders:selected', 'deleted-order');
    renderPage(<OrdersPage />);
    await waitFor(() => expect(detailHeading().textContent).toBe('ARD-0001'));
  });
});

describe('table rows open the drawer', () => {
  it('Merek: row click opens the edit drawer prefilled', async () => {
    renderPage(<BrandsPage />);
    fireEvent.click(await screen.findByText('Mares'));
    const dialog = await screen.findByRole('dialog');
    expect((within(dialog).getByLabelText(/Nama Merek/) as HTMLInputElement).value).toBe('Mares');
    expect(within(dialog).getByRole('button', { name: 'Simpan Perubahan' })).toBeTruthy();
    expect(screen.queryByLabelText('Edit merek')).toBeNull();
  });

  it('Merek: delete asks for confirmation inside the drawer', async () => {
    renderPage(<BrandsPage />);
    fireEvent.click(await screen.findByText('Mares'));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hapus' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Ya, hapus' }));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith('/api/brands/b1', expect.objectContaining({ method: 'DELETE' }))
    );
  });

  it('Kategori: row click opens the drawer; categories with products cannot be deleted', async () => {
    renderPage(<CategoriesPage />);
    fireEvent.click(await screen.findByText('Fins'));
    const dialog = await screen.findByRole('dialog');
    expect((within(dialog).getByLabelText(/Nama Kategori/) as HTMLInputElement).value).toBe('Fins');
    expect(within(dialog).getByText('3 produk di kategori ini')).toBeTruthy();
    expect(within(dialog).queryByRole('button', { name: 'Hapus' })).toBeNull();
  });

  it('Kategori: the product-count link does not open the drawer', async () => {
    renderPage(<CategoriesPage />);
    fireEvent.click(await screen.findByRole('link', { name: '3' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Kategori: "Tambah Kategori" opens an empty create drawer', async () => {
    renderPage(<CategoriesPage />);
    await screen.findByText('Fins');
    fireEvent.click(screen.getByRole('button', { name: /Tambah Kategori/ }));
    const dialog = await screen.findByRole('dialog');
    expect((within(dialog).getByLabelText(/Nama Kategori/) as HTMLInputElement).value).toBe('');
  });

  it('Pengguna: row click opens the user drawer', async () => {
    renderPage(<UsersPage />);
    fireEvent.click(await screen.findByText('Hanif'));
    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(within(dialog).getByText('Akun')).toBeTruthy());
    expect(screen.queryByLabelText('Lihat detail pengguna')).toBeNull();
  });

  it('Pengguna: drawer splits orders and addresses into tabs', async () => {
    renderPage(<UsersPage />);
    fireEvent.click(await screen.findByText('Hanif'));
    const dialog = await screen.findByRole('dialog');
    await within(dialog).findByText('Akun');

    // Summary: accurate total (not capped at the 10 loaded), single verified line.
    expect(within(dialog).getByText('12')).toBeTruthy();
    expect(within(dialog).getAllByText('Email terverifikasi')).toHaveLength(1);
    expect(within(dialog).getByText(/^Terakhir masuk sekitar 2 jam yang lalu$/)).toBeTruthy();
    expect(within(dialog).queryByText('ARD-0009')).toBeNull();

    const ordersTab = within(dialog).getByRole('tab', { name: 'Pesanan (12)' });
    fireEvent.mouseDown(ordersTab);
    fireEvent.click(ordersTab);
    await within(dialog).findByText('ARD-0009');
    expect(within(dialog).getByText('Menampilkan 1 dari 12 pesanan terbaru')).toBeTruthy();

    const addressTab = within(dialog).getByRole('tab', { name: 'Alamat (1)' });
    fireEvent.mouseDown(addressTab);
    fireEvent.click(addressTab);
    await within(dialog).findByText('Jl. Laut 1');
  });

  it('Pengguna: opening an order from the drawer remembers it for the Orders page', async () => {
    renderPage(<UsersPage />);
    fireEvent.click(await screen.findByText('Hanif'));
    const dialog = await screen.findByRole('dialog');
    const ordersTab = await within(dialog).findByRole('tab', { name: 'Pesanan (12)' });
    fireEvent.mouseDown(ordersTab);
    fireEvent.click(ordersTab);
    fireEvent.click(await within(dialog).findByText('ARD-0009'));
    expect(window.sessionStorage.getItem('admin:orders:selected')).toBe('o9');
  });
});
