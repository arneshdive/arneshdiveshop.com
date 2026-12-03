'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';

/**
 * Phone-only bar pinned to the bottom of the cart and checkout: the total and
 * the next step stay in view, and tapping the total opens the full summary in
 * a drawer. One component so both pages look and behave the same.
 */
export function MobileSummaryBar({
  totalLabel,
  total,
  totalNote,
  detailsLabel,
  drawerTitle,
  action,
  children,
}: {
  totalLabel: string;
  total: string;
  /** Small text after the total, e.g. "+ shipping" before it's known. */
  totalNote?: string;
  detailsLabel: string;
  drawerTitle: string;
  /** The primary button (Checkout / Pay). */
  action: React.ReactNode;
  /** Drawer content: the order summary. */
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  // Keep the page behind the drawer from scrolling.
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white rounded-t-2xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] pb-[env(safe-area-inset-bottom)]">
        <button type="button" onClick={() => setIsOpen(true)} className="w-full">
          <div className="px-6 pt-5 pb-4 flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="text-sm text-neutral-500">{totalLabel}</span>
              <span className="text-xl font-semibold tracking-tight whitespace-nowrap">{total}</span>
              {totalNote && <span className="text-xs text-neutral-400 truncate">{totalNote}</span>}
            </div>
            <div className="flex items-center gap-1 text-neutral-400 flex-shrink-0">
              <span className="text-xs">{detailsLabel}</span>
              <Icon icon="solar:alt-arrow-up-linear" className="w-4 h-4" />
            </div>
          </div>
        </button>
        <div className="px-6 pb-6">{action}</div>
      </div>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto animate-drawer-up">
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">{drawerTitle}</h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={detailsLabel}
                className="p-2 -mr-2 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <Icon icon="solar:close-circle-linear" className="w-6 h-6 text-neutral-400" />
              </button>
            </div>
            {children}
          </div>
        </div>
      )}
    </>
  );
}
