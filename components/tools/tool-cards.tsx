import { getTranslations } from 'next-intl/server';
import { Icon } from '@iconify/react';
import { Link } from '@/i18n/navigation';
import type { ToolPath } from '@/lib/tools/paths';

export const TOOL_ITEMS = [
  { key: 'co2o2', path: '/tools/tabel-co2-o2', icon: 'solar:stopwatch-linear' },
  { key: 'weight', path: '/tools/kalkulator-pemberat', icon: 'solar:scale-linear' },
  { key: 'size', path: '/tools/panduan-ukuran', icon: 'solar:ruler-linear' },
] as const satisfies readonly { key: string; path: ToolPath; icon: string }[];

export type ToolKey = (typeof TOOL_ITEMS)[number]['key'];

/** Grid of tool cards; `exclude` hides the tool the visitor is already on. */
export async function ToolCards({ exclude }: { exclude?: ToolKey }) {
  const t = await getTranslations('tools');
  const items = TOOL_ITEMS.filter((item) => item.key !== exclude);

  return (
    <ul className={`grid gap-4 ${items.length === 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2'}`}>
      {items.map((item) => (
        <li key={item.key}>
          <Link
            href={item.path}
            className="group flex h-full flex-col rounded-xl border border-neutral-200 p-5 transition-colors hover:border-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-900">
              <Icon icon={item.icon} className="h-6 w-6" />
            </span>
            <span className="mb-1 text-base font-semibold">{t(`items.${item.key}.name`)}</span>
            <span className="mb-4 text-neutral-500">{t(`items.${item.key}.description`)}</span>
            <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900">
              {t('common.openTool')}
              <Icon
                icon="solar:arrow-right-linear"
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
