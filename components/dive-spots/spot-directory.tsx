'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { Link } from '@/i18n/navigation';
import { AnimatedUnderline } from '@/components/ui/animated-underline';
import { cn } from '@/lib/utils/cn';
import type { Activity, Level, Region } from '@/lib/dive-spots/types';

export interface SpotCardData {
  slug: string;
  name: string;
  province: string;
  region: Region;
  activities: Activity[];
  levels: Level[];
  image: string;
  summary: string;
  bestSeason: string;
}

interface SpotDirectoryProps {
  spots: SpotCardData[];
  activities: readonly Activity[];
  regions: readonly Region[];
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors',
        active
          ? 'border-neutral-900 bg-neutral-900 text-white'
          : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900',
      )}
    >
      {children}
    </button>
  );
}

export function SpotDirectory({ spots, activities, regions }: SpotDirectoryProps) {
  const t = useTranslations('diveSpots');
  const [activity, setActivity] = useState<Activity | null>(null);
  const [region, setRegion] = useState<Region | null>(null);

  // Only offer regions that actually have spots.
  const availableRegions = useMemo(
    () => regions.filter((r) => spots.some((spot) => spot.region === r)),
    [regions, spots],
  );

  const visible = spots.filter(
    (spot) =>
      (activity === null || spot.activities.includes(activity)) &&
      (region === null || spot.region === region),
  );

  return (
    <div>
      <div className="mb-8 space-y-4 border-y border-neutral-200 py-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500 sm:w-24">
            {t('index.filterActivity')}
          </span>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <Chip active={activity === null} onClick={() => setActivity(null)}>
              {t('index.all')}
            </Chip>
            {activities.map((a) => (
              <Chip key={a} active={activity === a} onClick={() => setActivity(activity === a ? null : a)}>
                {t(`activities.${a}`)}
              </Chip>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500 sm:w-24">
            {t('index.filterRegion')}
          </span>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <Chip active={region === null} onClick={() => setRegion(null)}>
              {t('index.all')}
            </Chip>
            {availableRegions.map((r) => (
              <Chip key={r} active={region === r} onClick={() => setRegion(region === r ? null : r)}>
                {t(`regions.${r}`)}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-6 text-xs uppercase tracking-[0.13em] text-neutral-500" aria-live="polite">
        {t('index.results', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <div className="rounded-lg bg-neutral-50 px-6 py-16 text-center">
          <p className="mb-4 text-neutral-600">{t('index.empty')}</p>
          <button
            type="button"
            onClick={() => {
              setActivity(null);
              setRegion(null);
            }}
            className="text-sm font-medium text-neutral-900 underline underline-offset-4"
          >
            {t('index.reset')}
          </button>
        </div>
      ) : (
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((spot, index) => (
            <li key={spot.slug}>
              <article className="group flex h-full flex-col">
                <Link
                  href={`/spot-diving/${spot.slug}`}
                  className="relative mb-5 block aspect-[4/3] overflow-hidden rounded-lg bg-neutral-100"
                  aria-label={spot.name}
                >
                  <Image
                    src={spot.image}
                    alt={t('imageAlt', { name: spot.name })}
                    fill
                    preload={index < 3}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                    {spot.activities.map((a) => (
                      <span
                        key={a}
                        className="rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-900 backdrop-blur-sm"
                      >
                        {t(`activities.${a}`)}
                      </span>
                    ))}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col">
                  <p className="mb-2 text-[11px] uppercase tracking-[0.13em] text-neutral-500">
                    {spot.province} · {spot.levels.map((l) => t(`levels.${l}`)).join(', ')}
                  </p>
                  <h2 className="mb-3 text-2xl font-bold leading-[1.08] tracking-[-0.025em] text-neutral-900 lg:text-[28px]">
                    <Link
                      href={`/spot-diving/${spot.slug}`}
                      className="decoration-1 underline-offset-4 group-hover:underline"
                    >
                      {spot.name}
                    </Link>
                  </h2>
                  <p className="mb-4 line-clamp-3 text-sm leading-6 text-neutral-600">{spot.summary}</p>
                  <p className="mb-5 flex items-center gap-2 text-xs text-neutral-600">
                    <Icon icon="solar:calendar-linear" className="h-4 w-4 shrink-0 text-neutral-500" />
                    <span>
                      {t('card.bestSeason')}: <span className="font-medium text-neutral-900">{spot.bestSeason}</span>
                    </span>
                  </p>
                  <Link
                    href={`/spot-diving/${spot.slug}`}
                    className="mt-auto inline-flex w-fit items-center gap-2 text-sm font-medium text-neutral-900"
                  >
                    <AnimatedUnderline>{t('card.viewGuide')}</AnimatedUnderline>
                    <Icon icon="solar:arrow-right-linear" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
