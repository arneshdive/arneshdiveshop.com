import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/tool-page';
import { WeightCalculator } from '@/components/tools/weight-calculator';
import { buildToolMetadata } from '@/lib/tools/metadata';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildToolMetadata(locale, '/tools/kalkulator-pemberat', 'tools.weight');
}

export default async function KalkulatorPemberatPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ToolPage locale={locale} toolKey="weight">
      <WeightCalculator />
    </ToolPage>
  );
}
