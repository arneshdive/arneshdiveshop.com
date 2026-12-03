// @vitest-environment happy-dom
/**
 * Guards the move of the admin Orders/Products pages from server-read
 * `searchParams` to client-side `useSearchParams` (which is what lets those
 * routes be prerendered as static). The deep links from the dashboard
 * (`?status=`, `?category=`) must still preselect the filter.
 */
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

let currentSearch = '';
const prefetch = vi.fn();

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(currentSearch),
  useRouter: () => ({ push: vi.fn(), prefetch, refresh: vi.fn() }),
  useParams: () => ({}),
  usePathname: () => '/admin',
}));
vi.mock('@iconify/react', () => ({ Icon: () => null }));
vi.mock('next/image', () => ({ default: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import OrdersPage from './orders/page';
import { ProductsPage } from '@/components/admin/products-page-content';

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn(async (url: string) => ({
    ok: true,
    json: async () => {
      if (url.startsWith('/api/orders')) return { orders: [], total: 0, page: 1, pageSize: 20, totalPages: 0 };
      if (url.startsWith('/api/products')) return { products: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
      if (url.startsWith('/api/categories')) return { categories: [] };
      if (url.startsWith('/api/brands')) return { brands: [] };
      return {};
    },
  }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  currentSearch = '';
});

const calledUrls = () => fetchMock.mock.calls.map(([url]) => String(url));

describe('admin Orders page', () => {
  it('preselects the status tab from ?status=', async () => {
    currentSearch = 'status=processing';
    renderWithQuery(<OrdersPage />);
    await waitFor(() => expect(calledUrls().some(u => u.startsWith('/api/orders?'))).toBe(true));
    const url = calledUrls().find(u => u.startsWith('/api/orders?'))!;
    expect(new URLSearchParams(url.split('?')[1]).get('status')).toBe('processing');
    expect(screen.getByRole('button', { name: 'Dibayar' }).className).toContain('bg-white');
  });

  it('shows all orders without ?status=', async () => {
    renderWithQuery(<OrdersPage />);
    await waitFor(() => expect(calledUrls().some(u => u.startsWith('/api/orders?'))).toBe(true));
    const url = calledUrls().find(u => u.startsWith('/api/orders?'))!;
    expect(new URLSearchParams(url.split('?')[1]).has('status')).toBe(false);
  });

  it('ignores an unknown ?status= value', async () => {
    currentSearch = 'status=bogus';
    renderWithQuery(<OrdersPage />);
    await waitFor(() => expect(calledUrls().some(u => u.startsWith('/api/orders?'))).toBe(true));
    const url = calledUrls().find(u => u.startsWith('/api/orders?'))!;
    expect(new URLSearchParams(url.split('?')[1]).has('status')).toBe(false);
  });

  it('shows the list skeleton while orders load', () => {
    fetchMock.mockImplementation(() => new Promise(() => {}));
    renderWithQuery(<OrdersPage />);
    expect(screen.getByRole('status', { name: 'Memuat pesanan' })).toBeTruthy();
  });
});

describe('admin Products page', () => {
  it('preselects the category from ?category=', async () => {
    currentSearch = 'category=cat-123';
    renderWithQuery(<ProductsPage />);
    await waitFor(() => expect(calledUrls().some(u => u.startsWith('/api/products?'))).toBe(true));
    const url = calledUrls().find(u => u.startsWith('/api/products?'))!;
    expect(new URLSearchParams(url.split('?')[1]).get('category')).toBe('cat-123');
  });

  it('has no category filter without ?category=', async () => {
    renderWithQuery(<ProductsPage />);
    await waitFor(() => expect(calledUrls().some(u => u.startsWith('/api/products?'))).toBe(true));
    const url = calledUrls().find(u => u.startsWith('/api/products?'))!;
    expect(new URLSearchParams(url.split('?')[1]).has('category')).toBe(false);
  });

  it('shows the list skeleton while products load', () => {
    fetchMock.mockImplementation(() => new Promise(() => {}));
    renderWithQuery(<ProductsPage />);
    expect(screen.getByRole('status', { name: 'Memuat produk' })).toBeTruthy();
  });
});
