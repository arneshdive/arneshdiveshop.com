import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link, getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { Icon } from '@iconify/react';
import { AnimatedButton } from '@/components/ui/animated-button';
import { AnimatedUnderline } from '@/components/ui/animated-underline';
import { USPSection } from '@/components/layout/usp-section';
import { JsonLd } from '@/components/seo/json-ld';
import {
  DIVE_SPOT_SLUGS,
  getDiveSpot,
  getNearbySpots,
  getSpotContent,
  hasNativeSpotContent,
  type Activity,
  type NumberRange,
  type ShopCategory,
} from '@/lib/dive-spots/data';
import { formatMonthRanges } from '@/lib/dive-spots/format';
import { DIVE_SPOT_INDEX_PATH } from '@/lib/dive-spots/paths';
import { siteConfig } from '@/config/site';

interface SpotPageProps {
  params: Promise<{ slug: string; locale: string }>;
}

// Every locale × spot is prerendered; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => DIVE_SPOT_SLUGS.map((slug) => ({ locale, slug })));
}

const CATEGORY_ICONS: Record<ShopCategory, string> = {
  fins: 'mdi:diving-flippers',
  masker: 'mdi:diving-scuba-mask',
  snorkel: 'mdi:diving-snorkel',
  wetsuit: 'solar:t-shirt-linear',
  aksesoris: 'solar:bag-4-linear',
  bcd: 'mdi:diving-scuba',
  regulator: 'mdi:diving-scuba-tank',
};

/** Activities that map onto a storefront `divingType` filter. */
const SHOP_DIVING_TYPES: Activity[] = ['freediving', 'scuba'];

// Plain object literal so it satisfies next-intl's values index signature.
function range(r: NumberRange) {
  return { min: r.min, max: r.max };
}

function localizedUrl(href: string, locale: string) {
  return `${siteConfig.url}${getPathname({ href, locale })}`;
}

export async function generateMetadata({ params }: SpotPageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const spot = getDiveSpot(slug);
  const t = await getTranslations({ locale, namespace: 'diveSpots' });
  if (!spot) return { title: t('notFound') };

  const content = getSpotContent(spot, locale);
  const href = `${DIVE_SPOT_INDEX_PATH}/${spot.slug}`;
  const title = t('meta.spotTitle', { name: spot.name });
  // es/fr/ja reuse the English body copy, so give them a localized description
  // rather than an English summary.
  const description = hasNativeSpotContent(locale)
    ? content.summary
    : `${spot.name}, ${spot.province}. ${t('meta.spotDescriptionSuffix')}`;
  const canonical = localizedUrl(href, locale);

  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = localizedUrl(href, loc);
  }
  languages['x-default'] = `${siteConfig.url}${href}`;

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.name,
      type: 'article',
      images: [{ url: `${siteConfig.url}${spot.image}`, alt: t('imageAlt', { name: spot.name }) }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${siteConfig.url}${spot.image}`],
    },
  };
}

function SectionHeading({ id, index, children }: { id: string; index: number; children: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-baseline gap-3">
      <span className="text-[10px] font-semibold tracking-[0.18em] text-neutral-400">
        {String(index).padStart(2, '0')}
      </span>
      <h2 id={id} className="text-2xl font-bold leading-tight tracking-[-0.03em] text-neutral-950 lg:text-3xl">
        {children}
      </h2>
    </div>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="space-y-5 text-[16px] leading-8 text-neutral-700 lg:text-[17px]">
      {items.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 border-l-2 border-sky-300 pl-6 text-[15px] leading-7 text-neutral-700">
      {items.map((item) => (
        <li key={item} className="relative before:absolute before:-left-4 before:content-['—']">
          {item}
        </li>
      ))}
    </ul>
  );
}

export default async function SpotPage({ params }: SpotPageProps) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const spot = getDiveSpot(slug);
  if (!spot) notFound();

  const t = await getTranslations('diveSpots');
  const content = getSpotContent(spot, locale);
  const nearby = getNearbySpots(spot);
  const href = `${DIVE_SPOT_INDEX_PATH}/${spot.slug}`;
  const pageUrl = localizedUrl(href, locale);
  const bestSeason = formatMonthRanges(spot.bestMonths, locale, t('facts.yearRound'));
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${spot.coordinates.lat},${spot.coordinates.lng}`;
  const shopDivingTypes = SHOP_DIVING_TYPES.filter((a) => spot.activities.includes(a));

  const sections = [
    { id: 'tentang', label: t('sections.about') },
    { id: 'yang-bisa-dilihat', label: t('sections.highlights') },
    { id: 'musim-kondisi', label: t('sections.conditions') },
    { id: 'cara-ke-sana', label: t('sections.gettingThere') },
    { id: 'gear', label: t('sections.gear') },
    { id: 'keselamatan', label: t('sections.safety') },
  ] as const;

  const facts: Array<{ label: string; value: string }> = [
    { label: t('facts.province'), value: spot.province },
    { label: t('facts.activities'), value: spot.activities.map((a) => t(`activities.${a}`)).join(', ') },
    { label: t('facts.level'), value: spot.levels.map((l) => t(`levels.${l}`)).join(', ') },
    { label: t('facts.bestSeason'), value: bestSeason },
    { label: t('facts.waterTemp'), value: t('facts.tempValue', range(spot.waterTempC)) },
    { label: t('facts.visibility'), value: spot.visibilityM ? t('facts.visValue', range(spot.visibilityM)) : t('currents.bervariasi') },
    { label: t('facts.current'), value: t(`currents.${spot.current}`) },
    { label: t('facts.wetsuit'), value: t('facts.wetsuitValue', range(spot.gear.wetsuitMm)) },
  ];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'TouristAttraction',
          name: spot.name,
          description: content.summary,
          url: pageUrl,
          image: `${siteConfig.url}${spot.image}`,
          geo: {
            '@type': 'GeoCoordinates',
            latitude: spot.coordinates.lat,
            longitude: spot.coordinates.lng,
          },
          address: {
            '@type': 'PostalAddress',
            addressRegion: spot.province,
            addressCountry: 'ID',
          },
          containedInPlace: { '@type': 'AdministrativeArea', name: spot.province },
          touristType: spot.activities.map((a) => t(`activities.${a}`)),
          hasMap: mapUrl,
          subjectOf: {
            '@type': 'WebPage',
            url: pageUrl,
            citation: spot.sources.map((source) => source.url),
          },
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
            { '@type': 'ListItem', position: 3, name: spot.name, item: pageUrl },
          ],
        }}
      />

      <article>
        <header className="bg-neutral-50">
          <div className="mx-auto max-w-[1240px] px-6 pb-10 pt-6 lg:px-12 lg:pb-14 lg:pt-10">
            <nav
              aria-label="Breadcrumb"
              className="mb-10 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.13em] text-neutral-500 lg:mb-16"
            >
              <Link href="/" className="hover:text-neutral-900">{t('breadcrumb.home')}</Link>
              <span aria-hidden="true">/</span>
              <Link href={DIVE_SPOT_INDEX_PATH} className="hover:text-neutral-900">{t('breadcrumb.spots')}</Link>
              <span aria-hidden="true">/</span>
              <span className="text-neutral-900">{spot.name}</span>
            </nav>

            <div className="grid gap-8 lg:grid-cols-[1fr_0.4fr] lg:items-end">
              <div>
                <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-neutral-500">
                  {spot.province} · {t(`regions.${spot.region}`)}
                </p>
                <h1 className="max-w-[14ch] text-[clamp(2.5rem,6.5vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-neutral-950">
                  {spot.name}
                </h1>
                <div className="mt-6 flex flex-wrap gap-2">
                  {spot.activities.map((a) => (
                    <span
                      key={a}
                      className="rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-800"
                    >
                      {t(`activities.${a}`)}
                    </span>
                  ))}
                </div>
              </div>
              <p
                className="border-l border-neutral-300 pl-6 text-base leading-7 text-neutral-600"
                lang={hasNativeSpotContent(locale) ? undefined : 'en'}
              >
                {content.summary}
              </p>
            </div>
          </div>
        </header>

        <figure className="mx-auto max-w-[1440px] px-0 sm:px-6 lg:px-12">
          <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100 sm:rounded-lg lg:aspect-[16/7]">
            <Image
              src={spot.image}
              alt={t('imageAlt', { name: spot.name })}
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 px-6 text-[11px] text-neutral-400 sm:px-0">{t('imageCaption')}</figcaption>
        </figure>

        <div className="mx-auto grid max-w-[1240px] gap-12 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20 lg:px-12 lg:py-20">
          {/* Quick facts — first on mobile, right-hand column on desktop */}
          <aside className="lg:order-2">
            <div className="lg:sticky lg:top-28">
              <div className="rounded-lg border border-neutral-200 p-5 lg:p-6">
                <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
                  {t('facts.heading')}
                </p>
                <dl className="divide-y divide-neutral-100 text-sm">
                  {facts.map((fact) => (
                    <div key={fact.label} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 py-2.5">
                      <dt className="text-neutral-500">{fact.label}</dt>
                      <dd className="font-medium text-neutral-900">{fact.value}</dd>
                    </div>
                  ))}
                  <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 py-2.5">
                    <dt className="text-neutral-500">{t('facts.coordinates')}</dt>
                    <dd className="font-medium text-neutral-900">
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
                      >
                        {spot.coordinates.lat.toFixed(3)}, {spot.coordinates.lng.toFixed(3)}
                        <Icon icon="solar:map-arrow-up-linear" className="h-3.5 w-3.5" aria-label={t('facts.openMap')} />
                      </a>
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 text-[11px] leading-5 text-neutral-500">{t('facts.typicalNote')}</p>
              </div>

              <nav aria-label={t('sections.onThisPage')} className="mt-8 hidden border-t border-neutral-900 pt-5 lg:block">
                <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
                  {t('sections.onThisPage')}
                </p>
                <ol className="space-y-2.5">
                  {sections.map((section, index) => (
                    <li key={section.id} className="grid grid-cols-[22px_1fr] text-xs leading-5 text-neutral-600">
                      <span className="text-neutral-400">{String(index + 1).padStart(2, '0')}</span>
                      <a href={`#${section.id}`} className="hover:text-neutral-950">{section.label}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </aside>

          <div className="min-w-0 lg:order-1">
            {!hasNativeSpotContent(locale) && t('languageNote') && (
              <p className="mb-10 flex gap-3 rounded-lg bg-neutral-50 p-4 text-sm leading-6 text-neutral-600" lang={locale}>
                <Icon icon="solar:translation-linear" className="mt-1 h-4 w-4 shrink-0 text-neutral-500" />
                {t('languageNote')}
              </p>
            )}

            <div className="space-y-16" lang={hasNativeSpotContent(locale) ? undefined : 'en'}>
              <section className="scroll-mt-28" aria-labelledby={sections[0].id}>
                <SectionHeading id={sections[0].id} index={1}>{sections[0].label}</SectionHeading>
                <Paragraphs items={content.intro} />
              </section>

              <section className="scroll-mt-28" aria-labelledby={sections[1].id}>
                <SectionHeading id={sections[1].id} index={2}>{sections[1].label}</SectionHeading>
                <Bullets items={content.highlights} />
              </section>

              <section className="scroll-mt-28" aria-labelledby={sections[2].id}>
                <SectionHeading id={sections[2].id} index={3}>{sections[2].label}</SectionHeading>
                <Paragraphs items={content.conditions} />
              </section>

              <section className="scroll-mt-28" aria-labelledby={sections[3].id}>
                <SectionHeading id={sections[3].id} index={4}>{sections[3].label}</SectionHeading>
                <Paragraphs items={content.gettingThere} />
              </section>

              <section className="scroll-mt-28" aria-labelledby={sections[4].id}>
                <SectionHeading id={sections[4].id} index={5}>{sections[4].label}</SectionHeading>
                <Paragraphs items={content.gearNotes} />

                <div lang={locale}>
                  <p className="mb-5 mt-8 text-sm leading-6 text-neutral-500">{t('gear.intro')}</p>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {spot.gear.categories.map((category) => (
                      <li key={category}>
                        <Link
                          href={`/produk?category=${category}`}
                          className="group flex h-full flex-col gap-3 rounded-lg border border-neutral-200 p-4 transition-colors hover:border-neutral-900"
                        >
                          <Icon icon={CATEGORY_ICONS[category]} className="h-6 w-6 text-neutral-800" />
                          <span className="text-sm font-semibold text-neutral-900">
                            <AnimatedUnderline>{t(`gear.categories.${category}`)}</AnimatedUnderline>
                          </span>
                          {category === 'wetsuit' && (
                            <span className="text-xs leading-5 text-neutral-500">
                              {t('gear.wetsuitHint', range(spot.gear.wetsuitMm))}
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {shopDivingTypes.map((activity) => (
                      <AnimatedButton key={activity} asChild size="xs">
                        <Link href={`/produk?divingType=${activity}`} className="inline-flex items-center gap-2.5">
                          {t('gear.shopActivity', { activity: t(`activities.${activity}`) })}
                          <Icon icon="solar:arrow-right-linear" className="h-4 w-4" />
                        </Link>
                      </AnimatedButton>
                    ))}
                    {shopDivingTypes.length === 0 && (
                      <AnimatedButton asChild size="xs">
                        <Link href="/produk" className="inline-flex items-center gap-2.5">
                          {t('gear.browseAll')}
                          <Icon icon="solar:arrow-right-linear" className="h-4 w-4" />
                        </Link>
                      </AnimatedButton>
                    )}
                  </div>
                </div>
              </section>

              <section className="scroll-mt-28" aria-labelledby={sections[5].id}>
                <SectionHeading id={sections[5].id} index={6}>{sections[5].label}</SectionHeading>
                <Bullets items={content.safety} />
                <div className="mt-8 rounded-lg bg-neutral-900 p-6 text-white lg:p-8" lang={locale}>
                  <p className="text-sm leading-7 text-white/80">{t('operatorNote')}</p>
                </div>
              </section>
            </div>

            <section className="mt-20 border-t border-neutral-300 pt-8" aria-labelledby="sources-heading" lang={locale}>
              <p id="sources-heading" className="mb-4 text-xs uppercase tracking-[0.16em] text-neutral-500">
                {t('sections.sources')}
              </p>
              <ul className="space-y-3 text-sm leading-6 text-neutral-700">
                {spot.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
                    >
                      {source.title}
                    </a>{' '}
                    <span className="text-neutral-500">— {source.publisher}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs leading-5 text-neutral-500">{t('sourcesDisclaimer')}</p>
            </section>
          </div>
        </div>
      </article>

      {nearby.length > 0 && (
        <section className="border-t border-neutral-200 py-16 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 className="text-3xl font-bold tracking-tighter lg:text-[44px]">{t('sections.nearby')}</h2>
              <AnimatedButton asChild variant="outline" size="xs" className="!hidden sm:!flex">
                <Link href={DIVE_SPOT_INDEX_PATH} className="inline-flex items-center gap-2.5">
                  {t('breadcrumb.spots')}
                  <Icon icon="solar:arrow-right-linear" className="h-4 w-4" />
                </Link>
              </AnimatedButton>
            </div>
            <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {nearby.map((other) => (
                <li key={other.slug}>
                  <Link href={`${DIVE_SPOT_INDEX_PATH}/${other.slug}`} className="group block">
                    <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-lg bg-neutral-100">
                      <Image
                        src={other.image}
                        alt={t('imageAlt', { name: other.name })}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <p className="mb-1 text-[11px] uppercase tracking-[0.13em] text-neutral-500">{other.province}</p>
                    <h3 className="mb-2 text-xl font-bold tracking-[-0.02em] text-neutral-900 group-hover:underline group-hover:underline-offset-4">
                      {other.name}
                    </h3>
                    <p className="line-clamp-2 text-sm leading-6 text-neutral-600">
                      {getSpotContent(other, locale).summary}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="relative z-10 -mb-16 lg:-mb-20">
        <USPSection />
      </section>
    </>
  );
}
