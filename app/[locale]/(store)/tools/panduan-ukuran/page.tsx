import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { SizeGuide } from '@/components/tools/size-guide';
import { ToolPage } from '@/components/tools/tool-page';
import { buildToolMetadata } from '@/lib/tools/metadata';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildToolMetadata(locale, '/tools/panduan-ukuran', 'tools.size');
}

export default async function PanduanUkuranPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ToolPage locale={locale} toolKey="size">
      <SizeGuide />
    </ToolPage>
  );
}
