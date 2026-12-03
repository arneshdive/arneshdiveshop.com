'use client';

import { cn } from '@/lib/utils/cn';

/** Same input look as the contact form; text-base keeps iOS from zooming. */
export const inputClass =
  'w-full px-4 py-3 border border-neutral-200 rounded-lg text-base bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900';

export function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-neutral-900 mb-2">
      {children}
    </label>
  );
}

interface ChoiceGroupProps<T extends string | number> {
  name: string;
  legend: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
}

/**
 * Pill-style radio group: big touch targets on phones, still a real
 * <input type="radio"> for keyboard and screen-reader users.
 */
export function ChoiceGroup<T extends string | number>({
  name,
  legend,
  value,
  options,
  onChange,
  columns = 3,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset>
      <legend className="block text-sm font-medium text-neutral-900 mb-2">{legend}</legend>
      <div
        className={cn(
          'grid gap-2',
          columns === 2 && 'grid-cols-2',
          columns === 3 && 'grid-cols-3',
          columns === 4 && 'grid-cols-2 sm:grid-cols-4'
        )}
      >
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={String(option.value)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-neutral-900',
                checked
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 text-neutral-700 hover:border-neutral-400'
              )}
            >
              <input
                type="radio"
                name={name}
                value={String(option.value)}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
