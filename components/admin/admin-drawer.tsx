'use client';

/**
 * The right-hand drawer used across admin for "click a row → see / edit it".
 * It started life as the user-detail drawer on the Pengguna page and is
 * shared so every table page opens its rows the same way.
 *
 * Compose it as:
 *   <AdminDrawer open onClose>
 *     <AdminDrawerHeader title subtitle onClose />
 *     <AdminDrawerBody>…</AdminDrawerBody>
 *     <AdminDrawerFooter>…</AdminDrawerFooter>   // optional, pinned to the bottom
 *   </AdminDrawer>
 *
 * Anything that must stay clickable while the drawer is open (confirm
 * dialogs, popovers) has to render *inside* it: the drawer is modal and makes
 * the rest of the page inert.
 */

import type { ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { cn } from '@/lib/utils/cn';

export function AdminDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()} direction="right">
      <DrawerContent className="h-screen w-full max-w-xl mt-0 rounded-none right-0 left-auto top-0 bottom-0">
        <div className="h-full flex flex-col min-h-0">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}

export function AdminDrawerHeader({
  title,
  subtitle,
  badge,
  onClose,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small status pill shown next to the title. */
  badge?: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 flex-shrink-0">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <DrawerTitle className="text-xl font-semibold tracking-tight text-neutral-900 truncate">
            {title}
          </DrawerTitle>
          {badge}
        </div>
        {/* Always rendered: vaul/Radix warn when a dialog has no description. */}
        <DrawerDescription className={cn('text-sm text-neutral-500 mt-1 truncate', !subtitle && 'sr-only')}>
          {subtitle ?? title}
        </DrawerDescription>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="w-8 h-8 flex-shrink-0 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
      >
        <Icon icon="solar:close-circle-linear" className="w-5 h-5" />
      </button>
    </div>
  );
}

export function AdminDrawerBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex-1 min-h-0 overflow-y-auto px-6 pb-6', className)}>{children}</div>;
}

export function AdminDrawerFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex-shrink-0 border-t border-neutral-100 px-6 py-4 flex items-center gap-3">
      {children}
    </div>
  );
}

/** Grey rounded panel used to group content inside the drawer body. */
export function AdminDrawerSection({
  title,
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('bg-neutral-50 rounded-2xl p-5', className)}>
      {title && (
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-4">{title}</h3>
      )}
      {children}
    </div>
  );
}
