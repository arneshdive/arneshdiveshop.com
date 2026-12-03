// @vitest-environment happy-dom
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('@iconify/react', () => ({ Icon: () => null }));
vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { rich: () => null }),
}));
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  Link: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

import { SearchModal } from './search-modal';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('loads all categories only on first open and reuses them after reopening', async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ categories: [{ id: 'fins', name: 'Fins', slug: 'fins' }] }),
  });
  vi.stubGlobal('fetch', fetchMock);
  const onClose = vi.fn();
  const { rerender } = render(<SearchModal isOpen={false} onClose={onClose} />);
  expect(fetchMock).not.toHaveBeenCalled();

  rerender(<SearchModal isOpen onClose={onClose} />);
  await waitFor(() => expect(screen.getByRole('link', { name: 'Fins' })).toBeTruthy());
  expect(fetchMock).toHaveBeenCalledWith('/api/categories?all=true', expect.objectContaining({ signal: expect.any(AbortSignal) }));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'old search' } });

  rerender(<SearchModal isOpen={false} onClose={onClose} />);
  rerender(<SearchModal isOpen onClose={onClose} />);
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
  expect(screen.getByRole('link', { name: 'Fins' }).getAttribute('href')).toBe('/produk?category=fins');
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
