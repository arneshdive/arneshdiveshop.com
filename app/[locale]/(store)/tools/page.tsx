import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { USPSection } from '@/components/layout/usp-section';
import { JsonLd } from '@/components/seo/json-ld';
import { ToolCards, TOOL_ITEMS } from '@/components/tools/tool-cards';
import type { ToolSection } from '@/components/tools/tool-page';
import { buildToolMetadata, toolUrl } from '@/lib/tools/metadata';

interface ToolsIndexPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ToolsIndexPageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildToolMetadata(locale, '/tools', 'tools.index');
}

export default async function ToolsIndexPage({ params }: ToolsIndexPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('tools');
  const sections = t.raw('index.content') as ToolSection[];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: t('index.header.title'),
          description: t('index.meta.description'),
          url: toolUrl('/tools', locale),
          inLanguage: locale,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: TOOL_ITEMS.map((item, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: t(`items.${item.key}.name`),
              url: toolUrl(item.path, locale),
            })),
          },
        }}
      />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-20">
        <header className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-neutral-500">
            {t('index.header.eyebrow')}
          </p>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight mb-3">{t('index.header.title')}</h1>
          <p className="text-neutral-500 text-base">{t('index.header.description')}</p>
        </header>

        <ToolCards />

        <div className="mt-14 max-w-3xl space-y-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold mb-3">{section.heading}</h2>
              <div className="space-y-3">
                {section.body.map((paragraph, i) => (
                  <p key={i} className="text-base text-neutral-700 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <hr className="border-neutral-200" />
      </div>

      <section className="relative z-10 -mb-16 lg:-mb-20">
        <USPSection />
      </section>
    </>
  );
}
