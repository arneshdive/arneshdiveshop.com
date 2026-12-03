'use client';

import { useState } from 'react';
import Link from 'next/link';
import * as Tabs from '@radix-ui/react-tabs';
import { Icon } from '@iconify/react';
import { Ban } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { useUser, type UserWithDetails } from '@/lib/hooks/use-users';
import type { OrderStatus, UserRole } from '@/lib/db/schema';
import { orderStatusConfig } from '@/lib/constants/order-status';
import { formatRupiah } from '@/lib/utils/format';
import { formatPhone } from '@/lib/phone';
import { cn } from '@/lib/utils/cn';
import { storeSelectedOrderId } from '@/lib/admin/selected-order';
import {
  AdminDrawer,
  AdminDrawerBody,
  AdminDrawerFooter,
  AdminDrawerHeader,
  AdminDrawerSection,
} from '@/components/admin/admin-drawer';
import { Bone } from '@/components/admin/skeletons';

export const roleLabels: Record<UserRole, string> = {
  customer: 'Pelanggan',
  admin: 'Admin',
  super_admin: 'Super Admin',
};

type Customer = NonNullable<UserWithDetails['customer']>;

interface UserDetailDrawerProps {
  open: boolean;
  userId: string | null;
  onClose: () => void;
  onBlock: (id: string, blocked: boolean) => void;
  onResend: (id: string) => void;
  isBlocking: boolean;
  isResending: boolean;
}

/**
 * User detail: header (who), then tabs so the long lists — addresses and
 * order history — don't crowd the summary. Account actions sit in the footer.
 */
export function UserDetailDrawer({ open, userId, onClose, ...actions }: UserDetailDrawerProps) {
  const { user, isLoading } = useUser(userId);

  return (
    <AdminDrawer open={open} onClose={onClose}>
      {isLoading ? (
        <>
          <AdminDrawerHeader title="Memuat pengguna..." onClose={onClose} />
          <AdminDrawerBody className="space-y-4" >
            <Bone className="h-9 w-64 rounded-lg" />
            <Bone className="h-24 w-full rounded-2xl" />
            <Bone className="h-32 w-full rounded-2xl" />
          </AdminDrawerBody>
        </>
      ) : !user ? (
        <>
          <AdminDrawerHeader title="Pengguna tidak ditemukan" onClose={onClose} />
          <AdminDrawerBody className="flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center">
              <Icon icon="solar:user-linear" className="w-8 h-8 text-neutral-400" />
            </div>
          </AdminDrawerBody>
        </>
      ) : (
        // Keyed so the active tab and any open confirmation reset per user.
        <UserDetail key={user.id} user={user} onClose={onClose} {...actions} />
      )}
    </AdminDrawer>
  );
}

function UserDetail({
  user,
  onClose,
  onBlock,
  onResend,
  isBlocking,
  isResending,
}: Omit<UserDetailDrawerProps, 'open' | 'userId'> & { user: UserWithDetails }) {
  const [confirmingBlock, setConfirmingBlock] = useState(false);
  const customer = user.customer;
  const canResendInvite = user.role !== 'customer' && !user.emailVerified;
  const canBlock = user.role !== 'super_admin';

  const tabs = [
    { value: 'ringkasan', label: 'Ringkasan' },
    ...(customer
      ? [
          { value: 'pesanan', label: `Pesanan (${customer.orderCount})` },
          { value: 'alamat', label: `Alamat (${customer.addresses.length})` },
        ]
      : []),
  ];

  return (
    <>
      <AdminDrawerHeader
        title={user.name || 'Tanpa Nama'}
        subtitle={user.email}
        badge={
          <span className="flex items-center gap-1.5">
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600">
              {roleLabels[user.role]}
            </span>
            {user.blockedAt && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                Diblokir
              </span>
            )}
          </span>
        }
        onClose={onClose}
      />

      <Tabs.Root defaultValue="ringkasan" className="flex-1 min-h-0 flex flex-col">
        {tabs.length > 1 && (
          <div className="px-6 pb-4 flex-shrink-0">
            <Tabs.List className="flex gap-1 p-1 bg-neutral-100 rounded-lg w-fit" aria-label="Detail pengguna">
              {tabs.map((tab) => (
                <Tabs.Trigger
                  key={tab.value}
                  value={tab.value}
                  className="px-3 py-1.5 text-sm font-medium rounded-md transition-all text-neutral-500 hover:text-neutral-700 data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm"
                >
                  {tab.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </div>
        )}

        <Tabs.Content value="ringkasan" className="flex-1 min-h-0 flex flex-col focus:outline-none">
          <AdminDrawerBody className="space-y-4">
            <SummaryTab user={user} customer={customer} />
          </AdminDrawerBody>
        </Tabs.Content>
        {customer && (
          <>
            <Tabs.Content value="pesanan" className="flex-1 min-h-0 flex flex-col focus:outline-none">
              <AdminDrawerBody>
                <OrdersTab orders={customer.orders} total={customer.orderCount} onOpenOrder={onClose} />
              </AdminDrawerBody>
            </Tabs.Content>
            <Tabs.Content value="alamat" className="flex-1 min-h-0 flex flex-col focus:outline-none">
              <AdminDrawerBody>
                <AddressesTab addresses={customer.addresses} />
              </AdminDrawerBody>
            </Tabs.Content>
          </>
        )}
      </Tabs.Root>

      {(canResendInvite || canBlock) && (
        <AdminDrawerFooter>
          {confirmingBlock ? (
            <div className="flex items-center gap-2 w-full">
              <span className="text-sm text-neutral-600 mr-auto">
                {user.blockedAt
                  ? 'Buka blokir? Pengguna bisa login kembali.'
                  : 'Blokir? Pengguna tidak bisa login.'}
              </span>
              <button
                type="button"
                onClick={() => setConfirmingBlock(false)}
                disabled={isBlocking}
                className="px-3 py-2 text-sm font-medium text-neutral-600 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onBlock(user.id, !user.blockedAt);
                  setConfirmingBlock(false);
                }}
                disabled={isBlocking}
                className={cn(
                  'px-3 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50',
                  user.blockedAt ? 'bg-neutral-900 hover:bg-neutral-800' : 'bg-red-600 hover:bg-red-700'
                )}
              >
                {user.blockedAt ? 'Ya, buka blokir' : 'Ya, blokir'}
              </button>
            </div>
          ) : (
            <>
              {canBlock && (
                <button
                  type="button"
                  onClick={() => setConfirmingBlock(true)}
                  disabled={isBlocking}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors disabled:opacity-50',
                    user.blockedAt ? 'text-neutral-700 hover:bg-neutral-100' : 'text-red-600 hover:bg-red-50'
                  )}
                >
                  <Ban className="w-4 h-4" />
                  {isBlocking ? 'Memproses...' : user.blockedAt ? 'Buka Blokir' : 'Blokir Pengguna'}
                </button>
              )}
              {canResendInvite && (
                <button
                  type="button"
                  onClick={() => onResend(user.id)}
                  disabled={isResending}
                  className="ml-auto flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-neutral-900 rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-50"
                >
                  <Icon icon="solar:letter-linear" className="w-4 h-4" />
                  {isResending ? 'Mengirim...' : 'Kirim Ulang Undangan'}
                </button>
              )}
            </>
          )}
        </AdminDrawerFooter>
      )}
    </>
  );
}

function InfoRow({ icon, iconClassName, children }: { icon: string; iconClassName?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Icon icon={icon} className={cn('w-4 h-4 flex-shrink-0 text-neutral-400', iconClassName)} />
      <span className="text-sm text-neutral-700 min-w-0 truncate">{children}</span>
    </div>
  );
}

function SummaryTab({ user, customer }: { user: UserWithDetails; customer: Customer | null }) {
  return (
    <>
      {customer && (
        <div className="grid grid-cols-2 gap-4">
          <AdminDrawerSection>
            <p className="text-xs text-neutral-500">Total Belanja</p>
            <p className="text-lg font-semibold tracking-tight text-neutral-900 mt-1">
              {formatRupiah(customer.totalSpentCents)}
            </p>
          </AdminDrawerSection>
          <AdminDrawerSection>
            <p className="text-xs text-neutral-500">Total Pesanan</p>
            <p className="text-lg font-semibold tracking-tight text-neutral-900 mt-1">{customer.orderCount}</p>
          </AdminDrawerSection>
        </div>
      )}

      <AdminDrawerSection title="Akun">
        <div className="space-y-3">
          <InfoRow icon="solar:letter-linear">{user.email}</InfoRow>
          {user.emailVerified ? (
            <InfoRow icon="solar:check-read-linear" iconClassName="text-blue-500">Email terverifikasi</InfoRow>
          ) : (
            <InfoRow icon="solar:check-read-linear" iconClassName="text-neutral-300">
              <span className="text-neutral-500">
                {user.role === 'customer' ? 'Email belum terverifikasi' : 'Undangan belum diterima'}
              </span>
            </InfoRow>
          )}
          {customer?.phone && <InfoRow icon="solar:phone-linear">{formatPhone(customer.phone)}</InfoRow>}
          <InfoRow icon="solar:calendar-linear">
            Bergabung {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true, locale: idLocale })}
          </InfoRow>
          <InfoRow icon="solar:login-2-linear">
            {user.lastLoginAt ? (
              <span title={format(new Date(user.lastLoginAt), 'd MMMM yyyy, HH.mm', { locale: idLocale })}>
                Terakhir masuk {formatDistanceToNow(new Date(user.lastLoginAt), { addSuffix: true, locale: idLocale })}
              </span>
            ) : (
              <span className="text-neutral-500">Belum ada catatan masuk</span>
            )}
          </InfoRow>
        </div>
      </AdminDrawerSection>

      {!customer && (
        <p className="text-sm text-neutral-500 px-1">Pengguna ini belum memiliki profil pelanggan.</p>
      )}
    </>
  );
}

function OrdersTab({ orders, total, onOpenOrder }: { orders: Customer['orders']; total: number; onOpenOrder: () => void }) {
  if (orders.length === 0) {
    return <EmptyTab icon="solar:bag-3-linear" text="Belum ada pesanan" />;
  }

  return (
    <div className="space-y-1">
      {orders.map((order) => {
        const status = orderStatusConfig[order.status as OrderStatus];
        return (
          <Link
            key={order.id}
            href="/admin/orders"
            onClick={() => {
              // Opens this order on the Orders page.
              storeSelectedOrderId(order.id);
              onOpenOrder();
            }}
            className="flex items-center justify-between gap-3 p-3 -mx-3 rounded-xl hover:bg-neutral-50 transition-colors"
          >
            <div className="min-w-0">
              <p className="font-medium tracking-tight text-neutral-900 text-sm">{order.orderNumber}</p>
              <p className="text-xs text-neutral-500 mt-0.5">
                {format(new Date(order.createdAt), 'd MMMM yyyy', { locale: idLocale })}
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <p className="text-sm font-medium text-neutral-900">
                {formatRupiah(order.totalCents, order.currency as 'IDR' | 'USD')}
              </p>
              {status && (
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color} ${status.bgColor}`}>
                  {status.label}
                </span>
              )}
            </div>
          </Link>
        );
      })}
      {total > orders.length && (
        <p className="text-xs text-neutral-400 text-center pt-2">
          Menampilkan {orders.length} dari {total} pesanan terbaru
        </p>
      )}
    </div>
  );
}

function AddressesTab({ addresses }: { addresses: Customer['addresses'] }) {
  if (addresses.length === 0) {
    return <EmptyTab icon="solar:map-point-linear" text="Belum ada alamat tersimpan" />;
  }

  return (
    <div className="space-y-3">
      {addresses.map((address) => (
        <AdminDrawerSection key={address.id}>
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="font-medium text-neutral-900">
              {address.firstName} {address.lastName}
            </p>
            {address.isDefault && (
              <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-600">
                Utama
              </span>
            )}
          </div>
          <div className="text-sm text-neutral-600">
            <p>
              {address.address1}
              {address.address2 && `, ${address.address2}`}
            </p>
            <p>
              {address.rajaongkirCityName || address.rajaongkirCity}, {address.rajaongkirProvince}
            </p>
            <p>{address.rajaongkirPostalCode}</p>
          </div>
        </AdminDrawerSection>
      ))}
    </div>
  );
}

function EmptyTab({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center mb-3">
        <Icon icon={icon} className="w-6 h-6 text-neutral-400" />
      </div>
      <p className="text-sm text-neutral-500">{text}</p>
    </div>
  );
}
