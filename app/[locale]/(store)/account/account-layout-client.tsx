'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AccountSidebar } from '@/components/account/account-sidebar';
import { USPSection } from '@/components/layout/usp-section';

export default function AccountLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000, // 30 seconds - data stays fresh
        gcTime: 5 * 60 * 1000, // 5 minutes - keep in cache
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: 1,
      },
      mutations: {
        retry: 1,
      },
    },
  }));

  // No <Toaster /> here: the store layout already mounts one, and a second
  // made every toast on the account pages show up twice.
  return (
    <QueryClientProvider client={queryClient}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-6 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          <AccountSidebar />
          <main className="flex-1 min-w-0">
            {children}
          </main>
        </div>
      </div>

      {/* Separator */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <hr className="border-neutral-200" />
      </div>

      {/* USP Section - overlaps the footer below it */}
      <section className="relative z-10 -mb-16 lg:-mb-20">
        <USPSection />
      </section>
    </QueryClientProvider>
  );
}
