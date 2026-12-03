import { getTranslations } from 'next-intl/server';
import { Icon } from '@iconify/react';
import { Link, getPathname } from '@/i18n/navigation';
import { Accordion, AccordionItem } from '@/components/ui/accordion';
import { USPSection } from '@/components/layout/usp-section';
import { JsonLd } from '@/components/seo/json-ld';
import { siteConfig } from '@/config/site';
import { toolUrl } from '@/lib/tools/metadata';
import { ToolCards, TOOL_ITEMS, type ToolKey } from './tool-cards';

export interface ToolSection {
  heading: string;
  body: string[];
}

export interface ToolFaq {
  q: string;
  a: string;
}

interface ToolPageProps {
  locale: string;
  toolKey: ToolKey;
  /** The interactive tool (a client component). */
  children: React.ReactNode;
  /** Rendered between the header and the tool, e.g. a safety box. */
  beforeTool?: React.ReactNode;
}

/**
 * Shared server-rendered frame for every tool page: breadcrumb, header, the
 * tool itself, the explanatory article, FAQ (+ FAQPage JSON-LD) and links to
 * the other tools. The article/FAQ text lives in messages under
 * `tools.<toolKey>.content` / `.faq` so it's indexable in every locale.
 */
export async function ToolPage({ locale, toolKey, children, beforeTool }: ToolPageProps) {
  const t = await getTranslations('tools');
  const ns = toolKey;
  const item = TOOL_ITEMS.find((i) => i.key === toolKey)!;
  const sections = t.raw(`${ns}.content`) as ToolSection[];
  const faqs = t.raw(`${ns}.faq`) as ToolFaq[];
  const url = toolUrl(item.path, locale);
  const title = t(`${ns}.header.title`);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebApplication',
              name: title,
              description: t(`${ns}.meta.description`),
              url,
              applicationCategory: 'SportsApplication',
              operatingSystem: 'Any',
              inLanguage: locale,
              isAccessibleForFree: true,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' },
              publisher: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.q,
                acceptedAnswer: { '@type': 'Answer', text: faq.a },
              })),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: t('common.breadcrumbHome'), item: `${siteConfig.url}${getPathname({ href: '/', locale })}` },
                { '@type': 'ListItem', position: 2, name: t('common.breadcrumbTools'), item: toolUrl('/tools', locale) },
                { '@type': 'ListItem', position: 3, name: title, item: url },
              ],
            },
          ],
        }}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-20">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-neutral-500">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-neutral-900 transition-colors">
                {t('common.breadcrumbHome')}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon icon="solar:alt-arrow-right-linear" className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link href="/tools" className="hover:text-neutral-900 transition-colors">
                {t('common.breadcrumbTools')}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon icon="solar:alt-arrow-right-linear" className="h-3.5 w-3.5" />
            </li>
            <li className="text-neutral-900" aria-current="page">
              {t(`items.${toolKey}.name`)}
            </li>
          </ol>
        </nav>

        <header className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight mb-3">{title}</h1>
          <p className="text-neutral-500 text-base">{t(`${ns}.header.description`)}</p>
        </header>

        {beforeTool}

        <div className="mb-14">{children}</div>

        <article className="space-y-10">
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

          <section>
            <h2 className="text-xl font-semibold mb-4">{t('common.faqHeading')}</h2>
            <Accordion>
              {faqs.map((faq) => (
                <AccordionItem key={faq.q} title={faq.q}>
                  {faq.a}
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <p className="text-sm text-neutral-500">{t('common.disclaimer')}</p>
        </article>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 pb-16 lg:pb-24">
        <h2 className="text-lg font-semibold mb-4">{t('common.otherTools')}</h2>
        <ToolCards exclude={toolKey} />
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

/** Red-bordered safety box, used above the apnea tables. */
export function SafetyBox({ title, items }: { title: string; items: string[] }) {
  return (
    <aside
      role="note"
      className="mb-8 rounded-xl border-2 border-red-600 bg-red-50 p-5 text-red-950"
    >
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
        <Icon icon="solar:danger-triangle-bold" className="h-5 w-5 flex-shrink-0 text-red-600" />
        {title}
      </h2>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-base leading-snug">
            <Icon icon="solar:close-circle-linear" className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
