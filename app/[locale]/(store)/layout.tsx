import { setRequestLocale } from 'next-intl/server';
import { StoreLayoutClient } from '@/components/layout/store-layout-client';
import { Footer } from '@/components/layout/footer';
import { Toast } from '@/components/ui/toast';

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="min-h-screen flex flex-col font-sans text-sm leading-relaxed">
      <StoreLayoutClient>{children}</StoreLayoutClient>
      <Footer />
      <Toast />
    </div>
  );
}
