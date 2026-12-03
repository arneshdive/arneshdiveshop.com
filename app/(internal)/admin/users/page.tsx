'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { UserPlus } from 'lucide-react';
import { useUsers } from '@/lib/hooks/use-users';
import { clickableRowProps } from '@/components/admin/clickable-row';
import { Input, Select } from '@/components/admin/input';
import { UserDetailDrawer, roleLabels } from '@/components/admin/users/user-detail-drawer';
import { AnimatedButton } from '@/components/ui/animated-button';
import { Pagination } from '@/components/ui/pagination';
import { TableSkeleton } from '@/components/admin/skeletons';

const roleTabs: { value: '' | 'customer' | 'admin'; label: string }[] = [
  { value: '', label: 'Semua' },
  { value: 'customer', label: 'Pelanggan' },
  { value: 'admin', label: 'Admin' },
];

function InviteAdminModal({
  isOpen,
  onClose,
  onInvite,
  isLoading,
  error,
}: {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (email: string, role: 'admin' | 'super_admin') => void;
  isLoading: boolean;
  error: Error | null;
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'admin' | 'super_admin'>('admin');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInvite(email, role);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">Undang Admin</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <Icon icon="solar:close-circle-linear" className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email *"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            required
          />

          <Select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'admin' | 'super_admin')}
          >
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </Select>

          {error && <p className="text-sm text-red-500">{error.message}</p>}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading || !email}
              className="px-6 py-2.5 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Mengirim...' : 'Kirim Undangan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<'' | 'customer' | 'admin'>('');
  const { users, pagination, isLoading, blockUser, inviteAdmin, resendInvitation, isBlocking, isInviting, isResending, inviteError } =
    useUsers(page, roleFilter || undefined);
  // userId is kept while the drawer closes so its content doesn't change
  // during the slide-out animation.
  const [drawer, setDrawer] = useState<{ open: boolean; userId: string | null }>({ open: false, userId: null });
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const handleBlock = (id: string, blocked: boolean) => {
    blockUser({ id, blocked });
  };

  const handleInvite = (email: string, role: 'admin' | 'super_admin') => {
    inviteAdmin({ email, role });
    setIsInviteModalOpen(false);
  };

  const handleResend = (id: string) => {
    resendInvitation({ userId: id });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Pengguna</h1>
          <p className="text-sm text-neutral-500 mt-1">Kelola pengguna dan role akses</p>
        </div>
        <AnimatedButton onClick={() => setIsInviteModalOpen(true)} size="xs">
          <UserPlus className="w-4 h-4" />
          <span className="text-sm font-medium tracking-wide">Undang Admin</span>
        </AnimatedButton>
      </div>

      {/* Role Filter */}
      <div className="flex gap-1 p-1 bg-neutral-100 rounded-lg w-fit mb-6">
        {roleTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setRoleFilter(tab.value);
              setPage(1); // Reset to first page when filter changes
            }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
              roleFilter === tab.value
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && <TableSkeleton columns={3} label="Memuat pengguna" />}

      {/* Empty State */}
      {!isLoading && users.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center mb-4">
            <Icon icon="solar:users-group-rounded-linear" className="w-8 h-8 text-neutral-400" />
          </div>
          <p className="text-neutral-600 font-medium tracking-tight mb-1">Belum ada pengguna</p>
          <p className="text-sm text-neutral-500">
            Pengguna akan muncul setelah melakukan pendaftaran
          </p>
        </div>
      )}

      {/* User List */}
      {!isLoading && users.length > 0 && (
        <>
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Pengguna
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-medium text-neutral-500 uppercase tracking-wider hidden md:table-cell">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    {...clickableRowProps(() => setDrawer({ open: true, userId: user.id }))}
                    className={`hover:bg-neutral-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-neutral-50 ${user.blockedAt ? 'opacity-50' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center">
                          {user.blockedAt ? (
                            <Icon icon="solar:user-block-linear" className="w-5 h-5 text-red-400" />
                          ) : (
                            <Icon icon="solar:user-linear" className="w-5 h-5 text-neutral-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-neutral-900">
                            {user.name || 'Tanpa Nama'}
                            {user.blockedAt && (
                              <span className="ml-2 text-xs text-red-500">(Diblokir)</span>
                            )}
                          </p>
                          <p className="text-sm text-neutral-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-neutral-600">{roleLabels[user.role]}</span>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className={`text-sm ${user.emailVerified ? 'text-neutral-500' : 'text-yellow-600'}`}>
                        {user.emailVerified ? 'Terverifikasi' : (
                          <span className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                            Pending
                          </span>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* User Detail Drawer */}
      <UserDetailDrawer
        open={drawer.open}
        userId={drawer.userId}
        onClose={() => setDrawer((prev) => ({ ...prev, open: false }))}
        onBlock={handleBlock}
        onResend={handleResend}
        isBlocking={isBlocking}
        isResending={isResending}
      />

      {/* Invite Admin Modal */}
      <InviteAdminModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onInvite={handleInvite}
        isLoading={isInviting}
        error={inviteError}
      />
    </div>
  );
}
