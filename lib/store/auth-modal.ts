'use client';

import { create } from 'zustand';

/** Why the sign-in sheet was opened; picks its heading and copy. */
export type AuthModalReason = 'wishlist';

interface OpenOptions {
  reason: AuthModalReason;
  /** Runs once the shopper is signed in, before the sheet closes. */
  onSignedIn?: () => void | Promise<void>;
}

interface AuthModalState {
  isOpen: boolean;
  reason: AuthModalReason | null;
  onSignedIn: (() => void | Promise<void>) | null;
  open: (options: OpenOptions) => void;
  close: () => void;
}

/**
 * Sign in without leaving the page: anything that needs an account (the
 * wishlist heart, for now) opens this instead of navigating to /auth, so the
 * shopper keeps their place, scroll position and selected options.
 * Rendered once by <AuthModal /> in the store layout.
 */
export const useAuthModal = create<AuthModalState>()((set) => ({
  isOpen: false,
  reason: null,
  onSignedIn: null,
  open: ({ reason, onSignedIn }) => set({ isOpen: true, reason, onSignedIn: onSignedIn ?? null }),
  close: () => set({ isOpen: false, onSignedIn: null }),
}));
