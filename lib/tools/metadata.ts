import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { siteConfig } from '@/config/site';
import type { ToolPath } from './paths';

/** Absolute URL of a tool page in a locale (default locale is unprefixed). */
export function toolUrl(path: ToolPath, locale: string): string {
  return `${siteConfig.url}${getPathname({ href: path, locale })}`;
}

/**
 * Same metadata shape as the other static store pages (faq, tentang-kami):
 * canonical + every locale as a language alternate + x-default.
 * `namespace` is the tool's message namespace, e.g. "tools.co2o2".
 */
export async function buildToolMetadata(
  locale: string,
  path: ToolPath,
  namespace: string
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  const title = t('meta.title');
  const description = t('meta.description');
  const canonical = toolUrl(path, locale);

  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = toolUrl(path, loc);
  }
  languages['x-default'] = `${siteConfig.url}${path}`;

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
    },
  };
}
