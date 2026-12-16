'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FieldLabel, baseInputStyles } from '@/components/admin/input';

export interface ComboboxOption {
  id: string;
  name: string;
}

interface ComboboxProps {
  label: string;
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  /** Option to flag with a badge, e.g. the courier the customer picked. */
  highlightId?: string | null;
  highlightLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Searchable single-select for the admin. Type to filter, arrow keys to move,
 * Enter to pick, Escape to close.
 */
export function Combobox({
  label, options, value, onChange, highlightId, highlightLabel, placeholder = 'Pilih…', disabled, className = '',
}: ComboboxProps) {
  const inputId = useId();
  const listId = `${inputId}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const selected = options.find((option) => option.id === value);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? options.filter((option) => option.name.toLowerCase().includes(needle)) : options;
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const openList = () => {
    if (disabled) return;
    setQuery('');
    setActive(Math.max(0, options.findIndex((option) => option.id === value)));
    setOpen(true);
  };

  const pick = (id: string) => {
    onChange(id);
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return openList();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (filtered.length ? (current + step + filtered.length) % filtered.length : 0));
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (filtered[active]) pick(filtered[active].id);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <div className="relative">
        <input
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && filtered[active] ? `${listId}-${filtered[active].id}` : undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder}
          className={`${baseInputStyles} pr-9 text-sm`}
          value={open ? query : selected?.name ?? ''}
          onFocus={openList}
          onClick={() => !open && openList()}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <Icon icon="solar:alt-arrow-down-linear" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
      </div>
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full min-w-48 overflow-auto rounded-xl border border-neutral-200 bg-white p-1 shadow-lg"
        >
          {filtered.length === 0 && <li className="px-3 py-2 text-sm text-neutral-400">Tidak ditemukan</li>}
          {filtered.map((option, index) => (
            <li
              key={option.id}
              id={`${listId}-${option.id}`}
              role="option"
              aria-selected={option.id === value}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => pick(option.id)}
              onMouseEnter={() => setActive(index)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${
                index === active ? 'bg-neutral-100' : ''
              } ${option.id === value ? 'font-medium text-neutral-900' : 'text-neutral-700'}`}
            >
              <span>{option.name}</span>
              {highlightId === option.id && (
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                  {highlightLabel ?? 'Pilihan pembeli'}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
