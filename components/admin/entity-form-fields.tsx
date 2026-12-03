'use client';

/**
 * Form pieces shared by the simple admin entities (categories, brands).
 * Fields are the standard admin inputs from components/admin/input.tsx, so
 * these drawers look like every other admin form.
 */

import { Icon } from '@iconify/react';
import { FieldHint, Input } from '@/components/admin/input';

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Slugs may only hold lowercase letters, digits and hyphens. */
export function sanitizeSlug(slug: string): string {
  return slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
}

/**
 * New records get a read-only slug derived from the name. Existing records
 * can edit it, with a short note, because changing a live URL costs SEO.
 */
export function SlugField({ id, value, onChange, editable, placeholder, autoHint }: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  placeholder: string;
  autoHint: string;
}) {
  return (
    <div>
      <Input
        id={id}
        label="Slug"
        value={value}
        onChange={(e) => onChange(sanitizeSlug(e.target.value))}
        placeholder={placeholder}
        disabled={!editable}
        className="font-mono text-sm"
      />
      <FieldHint>
        {editable ? (
          <span className="flex items-start gap-1.5">
            <Icon icon="solar:info-circle-linear" className="w-3.5 h-3.5 mt-px flex-shrink-0 text-amber-600" />
            Slug adalah bagian dari URL. Mengubahnya bisa menurunkan peringkat di mesin pencari, jadi ubah hanya jika perlu.
          </span>
        ) : (
          autoHint
        )}
      </FieldHint>
    </div>
  );
}

/**
 * Footer delete control with an inline "are you sure" step, so no second
 * modal has to be stacked on top of the drawer.
 */
export function InlineDeleteButton({ confirming, onAsk, onCancel, onConfirm, isDeleting, label = 'Hapus' }: {
  confirming: boolean;
  onAsk: () => void;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
  label?: string;
}) {
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={onAsk}
        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
      >
        <Icon icon="solar:trash-bin-minimalistic-linear" className="w-4 h-4" />
        {label}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-neutral-600">Yakin hapus?</span>
      <button
        type="button"
        onClick={onCancel}
        disabled={isDeleting}
        className="px-3 py-2 text-sm font-medium text-neutral-600 rounded-lg hover:bg-neutral-100 transition-colors"
      >
        Batal
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={isDeleting}
        className="px-3 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
      >
        {isDeleting ? 'Menghapus...' : 'Ya, hapus'}
      </button>
    </div>
  );
}
