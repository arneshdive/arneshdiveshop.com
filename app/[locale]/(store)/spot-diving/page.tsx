import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { Icon } from '@iconify/react';
import { USPSection } from '@/components/layout/usp-section';
import { JsonLd } from '@/components/seo/json-ld';
import { SpotDirectory, type SpotCardData } from '@/components/dive-spots/spot-directory';
import { ACTIVITIES, DIVE_SPOTS, REGIONS, getSpotContent } from '@/lib/dive-spots/data';
import { formatMonthRanges } from '@/lib/dive-spots/format';
import { DIVE_SPOT_INDEX_PATH } from '@/lib/dive-spots/paths';
import { siteConfig } from '@/config/site';

interface SpotIndexPageProps {
  params: Promise<{ locale: string }>;
}

function localizedUrl(href: string, locale: string) {
  return `${siteConfig.url}${getPathname({ href, locale })}`;
}

export async function generateMetadata({ params }: SpotIndexPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'diveSpots' });
  const title = t('meta.title');
  const description = t('meta.description');
  const canonical = localizedUrl(DIVE_SPOT_INDEX_PATH, locale);

  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = localizedUrl(DIVE_SPOT_INDEX_PATH, loc);
  }
  languages['x-default'] = `${siteConfig.url}${DIVE_SPOT_INDEX_PATH}`;

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.name,
      type: 'website',
      images: [{ url: `${siteConfig.url}/lab/reef.jpg` }],
    },
  };
}

export default async function SpotIndexPage({ params }: SpotIndexPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('diveSpots');

  const cards: SpotCardData[] = DIVE_SPOTS.map((spot) => ({
    slug: spot.slug,
    name: spot.name,
    province: spot.province,
    region: spot.region,
    activities: spot.activities,
    levels: spot.levels,
    image: spot.image,
    summary: getSpotContent(spot, locale).summary,
    bestSeason: formatMonthRanges(spot.bestMonths, locale, t('facts.yearRound')),
  }));

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: t('index.listName'),
          url: localizedUrl(DIVE_SPOT_INDEX_PATH, locale),
          numberOfItems: DIVE_SPOTS.length,
          itemListElement: DIVE_SPOTS.map((spot, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: spot.name,
            url: localizedUrl(`${DIVE_SPOT_INDEX_PATH}/${spot.slug}`, locale),
          })),
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t('breadcrumb.home'), item: localizedUrl('/', locale) },
            {
              '@type': 'ListItem',
              position: 2,
              name: t('breadcrumb.spots'),
              item: localizedUrl(DIVE_SPOT_INDEX_PATH, locale),
            },
          ],
        }}
      />

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-12">
          <header className="mb-8 grid gap-6 lg:mb-10 lg:grid-cols-[1fr_0.8fr] lg:items-end">
            <div>
              <p className="mb-2 text-[10px] uppercase tracking-widest text-neutral-500 lg:text-xs">
                {t('index.eyebrow')}
              </p>
              <h1 className="text-3xl font-bold tracking-tighter lg:text-[44px] lg:leading-[1.05]">
                {t('index.title')}
              </h1>
            </div>
            <p className="max-w-xl text-sm leading-6 text-neutral-600 lg:text-base lg:leading-7">
              {t('index.intro')}
            </p>
          </header>

          <p className="mb-8 flex gap-3 rounded-lg bg-neutral-50 p-4 text-xs leading-5 text-neutral-600 lg:text-sm lg:leading-6">
            <Icon icon="solar:info-circle-linear" className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
            <span>{t('index.disclaimer')}</span>
          </p>

          <SpotDirectory spots={cards} activities={ACTIVITIES} regions={REGIONS} />
        </div>
      </section>

      <section className="relative z-10 -mb-16 lg:-mb-20">
        <USPSection />
      </section>
    </>
  );
}
