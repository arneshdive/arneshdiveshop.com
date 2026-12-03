import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ApneaTableTool } from '@/components/tools/apnea-table-tool';
import { SafetyBox, ToolPage } from '@/components/tools/tool-page';
import { buildToolMetadata } from '@/lib/tools/metadata';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildToolMetadata(locale, '/tools/tabel-co2-o2', 'tools.co2o2');
}

export default async function TabelCo2O2Page({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('tools.co2o2');

  return (
    <ToolPage
      locale={locale}
      toolKey="co2o2"
      beforeTool={<SafetyBox title={t('safety.title')} items={t.raw('safety.items') as string[]} />}
    >
      <ApneaTableTool />
    </ToolPage>
  );
}
