'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { cn } from '@/lib/utils/cn';
import {
  DEFAULT_PHONE_COUNTRY,
  getDialCode,
  listPhoneCountries,
  parsePhone,
  type CountryCode,
} from '@/lib/phone';

export interface PhoneInputLabels {
  search: string;
  noResults: string;
  chooseCountry: string;
}

const DEFAULT_LABELS: PhoneInputLabels = {
  search: 'Cari negara atau kode...',
  noResults: 'Negara tidak ditemukan',
  chooseCountry: 'Pilih kode negara',
};

export interface PhoneInputProps {
  /** Stored value: E.164 ("+6281234567890") or any legacy format. */
  value: string;
  /**
   * Called with E.164 when the number is valid. While it isn't (still typing),
   * called with "+<dial code><digits>" so "required" checks still see a value
   * and validity checks (`isValidPhone`) flag it. Empty input emits ''.
   */
  onChange: (value: string) => void;
  onBlur?: () => void;
  defaultCountry?: CountryCode;
  /** UI locale for country names (e.g. 'id', 'en'). */
  locale?: string;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  placeholder?: string;
  className?: string;
  labels?: Partial<PhoneInputLabels>;
  /**
   * Corner radius, to match the surrounding form: the storefront's fields are
   * `xl`, admin's (components/admin/input.tsx) are `lg`.
   */
  radius?: 'lg' | 'xl';
}

function deriveState(value: string, fallback: CountryCode): { country: CountryCode; national: string } {
  const parsed = parsePhone(value, fallback);
  if (parsed?.country) return { country: parsed.country, national: parsed.nationalNumber };
  return { country: fallback, national: value.replace(/^\+\d{0,3}/, '').replace(/\D/g, '') };
}

function emitFor(country: CountryCode, national: string): string {
  const digits = national.replace(/\D/g, '');
  if (!digits) return '';
  const parsed = parsePhoneNumberFromString(digits, country);
  if (parsed?.isValid()) return parsed.number;
  return `${getDialCode(country)}${digits.replace(/^0+/, '')}`;
}

function flagIcon(code: string) {
  return `circle-flags:${code.toLowerCase()}`;
}

export function PhoneInput({
  value,
  onChange,
  onBlur,
  defaultCountry = DEFAULT_PHONE_COUNTRY,
  locale = 'id',
  invalid,
  disabled,
  id,
  placeholder = '812-3456-7890',
  className,
  labels: labelOverrides,
  radius = 'xl',
}: PhoneInputProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const listId = useId();

  const [{ country, national }, setState] = useState(() => deriveState(value, defaultCountry));
  const lastEmitted = useRef(value);

  // Re-sync when the value is changed from outside (e.g. saved address or
  // profile loaded after mount), but not for our own onChange round-trips.
  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value;
      setState(deriveState(value, defaultCountry));
    }
  }, [value, defaultCountry]);

  const update = (nextCountry: CountryCode, nextNational: string) => {
    setState({ country: nextCountry, national: nextNational });
    const emitted = emitFor(nextCountry, nextNational);
    lastEmitted.current = emitted;
    onChange(emitted);
  };

  const handleNationalChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d\s()+-]/g, '');
    // Pasted a full international number ("+65 9123 4567" / "0065...")?
    // Switch the country instead of keeping "+65" inside the national part.
    if (/^\s*(\+|00)/.test(cleaned)) {
      const parsed = parsePhone(cleaned);
      if (parsed?.country && parsed.isValid()) {
        update(parsed.country, parsed.nationalNumber);
        return;
      }
      // Still typing an international number ("+", "+6", "+65 91…"): keep
      // it as typed until it's complete enough to pick the country.
      setState({ country, national: cleaned.trimStart() });
      const digits = cleaned.replace(/\D/g, '');
      const emitted = digits ? `+${digits.replace(/^00/, '')}` : '';
      lastEmitted.current = emitted;
      onChange(emitted);
      return;
    }
    update(country, cleaned.replace(/\+/g, ''));
  };

  // ---- Country picker ------------------------------------------------------
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);

  const countries = useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    let english: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([locale], { type: 'region' });
      english = new Intl.DisplayNames(['en'], { type: 'region' });
    } catch {
      // very old browsers: fall back to ISO codes
    }
    const list = listPhoneCountries().map((c) => ({
      ...c,
      name: names?.of(c.code) ?? c.code,
      englishName: english?.of(c.code) ?? c.code,
    }));
    list.sort((a, b) => a.name.localeCompare(b.name, locale));
    // Indonesia (default) always first.
    const idx = list.findIndex((c) => c.code === DEFAULT_PHONE_COUNTRY);
    if (idx > 0) list.unshift(...list.splice(idx, 1));
    return list;
  }, [locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    const qDigits = q.replace(/\D/g, '');
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.englishName.toLowerCase().includes(q) ||
        c.code.toLowerCase() === q ||
        (qDigits && c.dialCode.slice(1).startsWith(qDigits))
    );
  }, [countries, query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    searchRef.current?.focus();
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  const openPicker = () => {
    setQuery('');
    setActiveIndex(Math.max(0, countries.findIndex((c) => c.code === country)));
    setIsOpen(true);
  };

  const choose = (code: CountryCode) => {
    setIsOpen(false);
    update(code, national);
    numberRef.current?.focus();
  };

  const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = filtered[activeIndex];
      if (picked) choose(picked.code);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className={cn('relative w-full', className)}>
      <div
        className={cn(
          'flex w-full items-stretch border bg-white transition-colors focus-within:border-neutral-900',
          radius === 'lg'
            ? 'rounded-lg focus-within:ring-1 focus-within:ring-inset focus-within:ring-neutral-900'
            : 'rounded-xl',
          invalid ? 'border-red-400 focus-within:border-red-500' : 'border-neutral-200',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={() => (isOpen ? setIsOpen(false) : openPicker())}
          aria-label={labels.chooseCountry}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={cn(
            'flex shrink-0 items-center gap-1.5 border-r border-neutral-200 pl-3 pr-2 text-sm text-neutral-800 hover:bg-neutral-50',
            radius === 'lg' ? 'rounded-l-lg' : 'rounded-l-xl',
          )}
        >
          <Icon icon={flagIcon(country)} className="h-5 w-5" />
          <span className="tabular-nums">{getDialCode(country)}</span>
          <Icon icon="solar:alt-arrow-down-linear" className="h-3.5 w-3.5 text-neutral-400" />
        </button>
        <input
          ref={numberRef}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          disabled={disabled}
          value={national}
          onChange={(e) => handleNationalChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          className={cn(
            'min-w-0 flex-1 bg-transparent px-3 placeholder:text-neutral-400 focus:outline-none',
            // `lg` mirrors the admin field metrics so it lines up with them.
            // text-base like every other field (and under 16px iOS zooms in on focus)
            radius === 'lg' ? 'rounded-r-lg py-2.5 text-base' : 'rounded-r-xl py-3 text-base',
          )}
        />
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg sm:right-auto sm:w-80">
          <div className="border-b border-neutral-100 p-2">
            <div className="flex items-center gap-2 rounded-lg bg-neutral-50 px-3">
              <Icon icon="solar:magnifer-linear" className="h-4 w-4 shrink-0 text-neutral-400" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onSearchKeyDown}
                placeholder={labels.search}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={filtered[activeIndex] ? `${listId}-${filtered[activeIndex].code}` : undefined}
                className="w-full bg-transparent py-2 text-sm focus:outline-none"
              />
            </div>
          </div>
          <ul ref={listRef} id={listId} role="listbox" className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-neutral-500">{labels.noResults}</li>
            )}
            {filtered.map((c, index) => (
              <li
                key={c.code}
                id={`${listId}-${c.code}`}
                data-index={index}
                role="option"
                aria-selected={c.code === country}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(c.code)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 px-4 py-2 text-sm',
                  index === activeIndex && 'bg-neutral-100',
                  c.code === country && 'font-medium'
                )}
              >
                <Icon icon={flagIcon(c.code)} className="h-5 w-5 shrink-0" />
                <span className="flex-1 truncate">{c.name}</span>
                <span className="tabular-nums text-neutral-500">{c.dialCode}</span>
                {c.code === country && <Icon icon="solar:check-read-linear" className="h-4 w-4" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
