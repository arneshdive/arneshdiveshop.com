'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils/cn';

export type DateFilter = '' | 'today' | 'this_week' | 'this_month';
export type ExportFormat = 'csv' | 'excel';

export const dateFilterOptions: { value: DateFilter; label: string }[] = [
  { value: '', label: 'Semua' },
  { value: 'today', label: 'Hari Ini' },
  { value: 'this_week', label: 'Minggu Ini' },
  { value: 'this_month', label: 'Bulan Ini' },
];

/** Segmented control for the period; same look as the status tabs. */
export function PeriodFilter({ value, onChange }: { value: DateFilter; onChange: (value: DateFilter) => void }) {
  return (
    <div role="radiogroup" aria-label="Periode" className="flex gap-1 p-1 bg-neutral-100 rounded-lg">
      {dateFilterOptions.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-all whitespace-nowrap',
              active ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const exportOptions: { format: ExportFormat; label: string; hint: string; icon: string }[] = [
  { format: 'csv', label: 'CSV', hint: 'Untuk spreadsheet apa pun', icon: 'solar:document-text-linear' },
  { format: 'excel', label: 'Excel', hint: 'File .xlsx', icon: 'solar:document-linear' },
];

/**
 * Export button + format menu. `scope` describes what will be exported
 * (current status tab and period) so the admin knows before downloading.
 */
export function ExportMenu({
  onExport,
  isExporting,
  scope,
}: {
  onExport: (format: ExportFormat) => void;
  isExporting: boolean;
  scope: string;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        disabled={isExporting}
        className="h-[38px] flex items-center gap-2 px-3.5 text-sm font-medium text-neutral-700 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed data-[state=open]:bg-neutral-50"
      >
        <Icon
          icon={isExporting ? 'solar:spinner-line' : 'solar:download-minimalistic-linear'}
          className={cn('w-4 h-4', isExporting && 'animate-spin')}
        />
        {isExporting ? 'Mengekspor...' : 'Ekspor'}
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-64 bg-white border border-neutral-200 rounded-xl shadow-lg p-1.5"
        >
          <DropdownMenu.Label className="px-2.5 pt-1.5 pb-2 text-xs text-neutral-500">
            Ekspor <span className="font-medium text-neutral-700">{scope}</span>
          </DropdownMenu.Label>
          {exportOptions.map((option) => (
            <DropdownMenu.Item
              key={option.format}
              onSelect={() => onExport(option.format)}
              className="flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm text-neutral-700 cursor-pointer outline-none data-[highlighted]:bg-neutral-100"
            >
              <Icon icon={option.icon} className="w-4 h-4 text-neutral-500" />
              <div>
                <div className="font-medium">{option.label}</div>
                <div className="text-xs text-neutral-500">{option.hint}</div>
              </div>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
