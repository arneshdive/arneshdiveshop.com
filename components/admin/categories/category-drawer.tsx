'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { toast } from 'sonner';
import type { CategoryWithCount, useCategories } from '@/lib/hooks/use-categories';
import {
  AdminDrawer,
  AdminDrawerBody,
  AdminDrawerFooter,
  AdminDrawerHeader,
  AdminDrawerSection,
} from '@/components/admin/admin-drawer';
import { InlineDeleteButton, SlugField, generateSlug } from '@/components/admin/entity-form-fields';
import { Input, Textarea } from '@/components/admin/input';

type CategoryActions = Pick<
  ReturnType<typeof useCategories>,
  'createCategory' | 'updateCategory' | 'deleteCategory' | 'isCreating' | 'isUpdating' | 'isDeleting'
>;

interface CategoryDrawerProps extends CategoryActions {
  open: boolean;
  /** The category to show and edit, or null to create a new one. */
  category: CategoryWithCount | null;
  onClose: () => void;
}

export function CategoryDrawer({ open, category, onClose, ...actions }: CategoryDrawerProps) {
  return (
    <AdminDrawer open={open} onClose={onClose}>
      {/* Keyed so switching rows (or create ↔ edit) starts from fresh form state. */}
      <CategoryForm key={category?.id ?? 'new'} category={category} onClose={onClose} {...actions} />
    </AdminDrawer>
  );
}

function CategoryForm({
  category,
  onClose,
  createCategory,
  updateCategory,
  deleteCategory,
  isCreating,
  isUpdating,
  isDeleting,
}: Omit<CategoryDrawerProps, 'open'>) {
  const isEdit = category !== null;
  const [name, setName] = useState(category?.name ?? '');
  const [slug, setSlug] = useState(category?.slug ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const productCount = category?.productCount ?? 0;

  const handleNameChange = (value: string) => {
    setName(value);
    // New categories follow the name; existing slugs are live URLs and only
    // change when edited on purpose.
    if (!isEdit) setSlug(generateSlug(value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const data = { name, slug, description: description || null };
    const callbacks = {
      onSuccess: () => {
        toast.success(isEdit ? 'Kategori berhasil diperbarui' : 'Kategori berhasil ditambahkan');
        onClose();
      },
      onError: (err: Error) => {
        toast.error(err.message || (isEdit ? 'Gagal memperbarui kategori' : 'Gagal menambahkan kategori'));
        setError(err.message);
      },
    };
    if (category) updateCategory({ id: category.id, data }, callbacks);
    else createCategory(data, callbacks);
  };

  const handleDelete = () => {
    if (!category) return;
    deleteCategory(category.id, {
      onSuccess: () => {
        toast.success('Kategori berhasil dihapus');
        onClose();
      },
      onError: (err: Error) => {
        toast.error(err.message || 'Gagal menghapus kategori');
        setConfirmingDelete(false);
      },
    });
  };

  const isSaving = isCreating || isUpdating;

  return (
    <form onSubmit={handleSubmit} className="h-full flex flex-col min-h-0">
      <AdminDrawerHeader
        title={isEdit ? category.name : 'Tambah Kategori'}
        subtitle={isEdit ? `/${category.slug}` : 'Kategori baru untuk produk Anda'}
        onClose={onClose}
      />

      <AdminDrawerBody className="space-y-4">
        {isEdit && (
          <AdminDrawerSection title="Produk">
            {productCount > 0 ? (
              <Link
                href={`/admin/products?category=${category.id}`}
                // Close first so the drawer's modal/scroll lock is released
                // cleanly instead of being torn down mid-navigation.
                onClick={onClose}
                className="flex items-center justify-between text-sm text-neutral-700 hover:text-neutral-900 group"
              >
                <span>{productCount} produk di kategori ini</span>
                <span className="flex items-center gap-1 font-medium">
                  Lihat produk
                  <Icon icon="solar:arrow-right-linear" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ) : (
              <p className="text-sm text-neutral-500">Belum ada produk di kategori ini</p>
            )}
          </AdminDrawerSection>
        )}

        <Input
          id="category-name"
          label="Nama Kategori *"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Nama kategori"
        />
        <SlugField
          id="category-slug"
          value={slug}
          onChange={setSlug}
          editable={isEdit}
          placeholder="slug-kategori"
          autoHint="Slug dibuat otomatis dari nama kategori"
        />
        <Textarea
          id="category-description"
          label="Deskripsi"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Deskripsi singkat (opsional)"
          rows={3}
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
      </AdminDrawerBody>

      <AdminDrawerFooter>
        {/* A category that still has products can't be deleted; say why
            instead of offering a button that would fail. */}
        {isEdit && productCount > 0 && (
          <p className="text-xs text-neutral-500 max-w-[14rem]">
            Pindahkan {productCount} produk terkait sebelum menghapus kategori ini.
          </p>
        )}
        {isEdit && productCount === 0 && (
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
              {isSaving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Kategori'}
            </button>
          </div>
        )}
      </AdminDrawerFooter>
    </form>
  );
}
