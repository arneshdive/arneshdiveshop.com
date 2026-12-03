import { setRequestLocale } from 'next-intl/server';
import RootDocument from '@/components/layout/root-document';
import { routing } from '@/i18n/routing';

export { metadata, viewport } from '@/components/layout/root-document';

export default function InternalLayout({ children }: { children: React.ReactNode }) {
  setRequestLocale(routing.defaultLocale);
  return <RootDocument locale={routing.defaultLocale}>{children}</RootDocument>;
}
