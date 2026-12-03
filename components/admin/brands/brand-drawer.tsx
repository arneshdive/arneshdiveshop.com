'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import type { Brand } from '@/lib/db/schema';
import type { useBrands } from '@/lib/hooks/use-brands';
import {
  AdminDrawer,
  AdminDrawerBody,
  AdminDrawerFooter,
  AdminDrawerHeader,
} from '@/components/admin/admin-drawer';
import { InlineDeleteButton, SlugField, generateSlug } from '@/components/admin/entity-form-fields';
import { FieldHint, Input, Textarea } from '@/components/admin/input';

type BrandActions = Pick<
  ReturnType<typeof useBrands>,
  'createBrand' | 'updateBrand' | 'deleteBrand' | 'isCreating' | 'isUpdating' | 'isDeleting'
>;

interface BrandDrawerProps extends BrandActions {
  open: boolean;
  /** The brand to show and edit, or null to create a new one. */
  brand: Brand | null;
  onClose: () => void;
}

export function BrandDrawer({ open, brand, onClose, ...actions }: BrandDrawerProps) {
  return (
    <AdminDrawer open={open} onClose={onClose}>
      {/* Keyed so switching rows (or create ↔ edit) starts from fresh form state. */}
      <BrandForm key={brand?.id ?? 'new'} brand={brand} onClose={onClose} {...actions} />
    </AdminDrawer>
  );
}

function BrandForm({
  brand,
  onClose,
  createBrand,
  updateBrand,
  deleteBrand,
  isCreating,
  isUpdating,
  isDeleting,
}: Omit<BrandDrawerProps, 'open'>) {
  const isEdit = brand !== null;
  const [name, setName] = useState(brand?.name ?? '');
  const [slug, setSlug] = useState(brand?.slug ?? '');
  const [description, setDescription] = useState(brand?.description ?? '');
  const [logoUrl, setLogoUrl] = useState(brand?.logoUrl ?? '');
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleNameChange = (value: string) => {
    setName(value);
    // New brands follow the name; existing slugs are live URLs and only
    // change when edited on purpose.
    if (!isEdit) setSlug(generateSlug(value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const data = {
      name,
      slug,
      description: description || null,
      logoUrl: logoUrl || null,
    };
    const callbacks = {
      onSuccess: () => {
        toast.success(isEdit ? 'Merek berhasil diperbarui' : 'Merek berhasil ditambahkan');
        onClose();
      },
      onError: (err: Error) => {
        toast.error(err.message || (isEdit ? 'Gagal memperbarui merek' : 'Gagal menambahkan merek'));
        setError(err.message);
      },
    };
    if (brand) updateBrand({ id: brand.id, data }, callbacks);
    else createBrand(data, callbacks);
  };

  const handleDelete = () => {
    if (!brand) return;
    deleteBrand(brand.id, {
      onSuccess: () => {
        toast.success('Merek berhasil dihapus');
        onClose();
      },
      onError: (err: Error) => {
        toast.error(err.message || 'Gagal menghapus merek');
        setConfirmingDelete(false);
      },
    });
  };

  const isSaving = isCreating || isUpdating;

  return (
    <form onSubmit={handleSubmit} className="h-full flex flex-col min-h-0">
      <AdminDrawerHeader
        title={isEdit ? brand.name : 'Tambah Merek'}
        subtitle={isEdit ? `/${brand.slug}` : 'Merek baru untuk produk Anda'}
        onClose={onClose}
      />

      <AdminDrawerBody className="space-y-4">
        <Input
          id="brand-name"
          label="Nama Merek *"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Nama merek"
        />
        <SlugField
          id="brand-slug"
          value={slug}
          onChange={setSlug}
          editable={isEdit}
          placeholder="slug-merek"
          autoHint="Slug dibuat otomatis dari nama merek"
        />
        <Textarea
          id="brand-description"
          label="Deskripsi"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Deskripsi singkat merek (opsional)"
          rows={3}
        />
        <div>
          <Input
            id="brand-logo"
            label="URL Logo"
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://example.com/logo.png"
          />
          <FieldHint>URL gambar logo merek (opsional)</FieldHint>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </AdminDrawerBody>

      <AdminDrawerFooter>
        {isEdit && (
          <InlineDeleteButton
            confirming={confirmingDelete}
            onAsk={() => setConfirmingDelete(true)}
            onCancel={() => setConfirmingDelete(false)}
            onConfirm={handleDelete}
            isDeleting={isDeleting}
          />
        )}
        {!confirmingDelete && (
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving || !name.trim()}
              className="px-6 py-2.5 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Merek'}
            </button>
          </div>
        )}
      </AdminDrawerFooter>
    </form>
  );
}
