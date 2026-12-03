'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/header';
import { ShopContactProvider } from '@/components/contact/shop-contact-context';
import { ContactClickTracker } from '@/components/contact/contact-click-tracker';
import { WhatsappFab } from '@/components/contact/whatsapp-fab';

export function StoreLayoutClient({
  children,
  whatsapp,
}: {
  children: React.ReactNode;
  whatsapp: string;
}) {
  const pathname = usePathname();
  const isHomepage = pathname === '/';

  return (
    <ShopContactProvider whatsapp={whatsapp}>
      <div className="relative z-20 flex flex-col flex-1 bg-white">
        <Header />
        <main className={`flex-1 ${isHomepage ? '' : 'pt-[72px]'}`}>{children}</main>
      </div>
      <ContactClickTracker />
      <WhatsappFab />
    </ShopContactProvider>
  );
}
