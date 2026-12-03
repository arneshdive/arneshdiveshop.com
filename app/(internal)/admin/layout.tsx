'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AdminSidebar } from '@/components/admin/sidebar';
import { Toast } from '@/components/ui/toast';

export default function AdminLayout({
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

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex justify-center bg-neutral-100">
        {/* Centered Container */}
        <div className="w-full max-w-[1920px] flex bg-gradient-to-b from-neutral-50 to-neutral-100">
          {/* Sidebar */}
          <AdminSidebar />

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col h-screen overflow-y-auto">
            {/* Page Content */}
            {/* No bottom padding here: `main` is height-locked (min-h-0) so
                full-height pages like Orders can scroll internally, which
                means taller pages overflow it and its padding-bottom would
                sit behind the content. The spacer below is a real box, so it
                lands after the content on tall pages and still reserves the
                gap on full-height ones. */}
            <main className="flex-1 flex flex-col min-h-0 px-6 pt-6 lg:px-8 lg:pt-8">
              <div className="w-full max-w-[1440px] mx-auto flex-1 flex flex-col min-h-0">
                {children}
                <div aria-hidden className="h-6 lg:h-8 shrink-0" />
              </div>
            </main>
          </div>
        </div>
      </div>
      <Toast />
    </QueryClientProvider>
  );
}
