'use client';

import { create } from 'zustand';

export type WishlistResult = 'ok' | 'needs-auth' | 'error';

interface WishlistState {
  /** Saved product ids. Only meaningful once `loaded` is true. */
  ids: Set<string>;
  /** null until the first load answers. */
  signedIn: boolean | null;
  loaded: boolean;
  /**
   * Fetch the saved ids. Concurrent calls share one request (a product grid
   * mounts a heart per card); `force` refetches, e.g. right after sign-in.
   */
  load: (force?: boolean) => Promise<void>;
  add: (productId: string) => Promise<WishlistResult>;
  remove: (productId: string) => Promise<WishlistResult>;
}

let inflight: Promise<void> | null = null;

function withId(ids: Set<string>, id: string, present: boolean): Set<string> {
  const next = new Set(ids);
  if (present) next.add(id);
  else next.delete(id);
  return next;
}

export const useWishlistStore = create<WishlistState>()((set, get) => ({
  ids: new Set(),
  signedIn: null,
  loaded: false,

  load: (force = false) => {
    if (!force && (get().loaded || inflight)) return inflight ?? Promise.resolve();

    const request: Promise<void> = (async () => {
      try {
        const res = await fetch('/api/wishlist', { cache: 'no-store' });
        if (!res.ok) throw new Error(`wishlist ${res.status}`);
        const data: { signedIn: boolean; productIds: string[] } = await res.json();
        set({ ids: new Set(data.productIds), signedIn: data.signedIn, loaded: true });
      } catch (error) {
        // Leave the hearts empty; a tap still works (it asks the server).
        console.error('Failed to load wishlist:', error);
      }
    })().finally(() => {
      if (inflight === request) inflight = null;
    });
    inflight = request;
    return request;
  },

  // Both mutations are optimistic: the heart fills/empties at once and rolls
  // back if the server says no.
  add: async (productId) => {
    if (get().signedIn === false) return 'needs-auth';
    set((s) => ({ ids: withId(s.ids, productId, true) }));
    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) return 'ok';
      set((s) => ({ ids: withId(s.ids, productId, false) }));
      if (res.status === 401) {
        set({ signedIn: false });
        return 'needs-auth';
      }
      return 'error';
    } catch {
      set((s) => ({ ids: withId(s.ids, productId, false) }));
      return 'error';
    }
  },

  remove: async (productId) => {
    set((s) => ({ ids: withId(s.ids, productId, false) }));
    try {
      const res = await fetch(`/api/wishlist/${encodeURIComponent(productId)}`, { method: 'DELETE' });
      if (res.ok) return 'ok';
      set((s) => ({ ids: withId(s.ids, productId, true) }));
      if (res.status === 401) {
        set({ signedIn: false });
        return 'needs-auth';
      }
      return 'error';
    } catch {
      set((s) => ({ ids: withId(s.ids, productId, true) }));
      return 'error';
    }
  },
}));
