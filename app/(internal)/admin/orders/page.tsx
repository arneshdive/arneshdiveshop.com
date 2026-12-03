'use client';

import { Suspense, useState, useCallback, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Icon } from '@iconify/react';
import { toast } from 'sonner';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { OrderListItem } from '@/components/admin/orders/order-list-item';
import { OrderDetail } from '@/components/admin/orders/order-detail';
import { OrderListSkeleton, PageHeader } from '@/components/admin/skeletons';
import { readSelectedOrderId, storeSelectedOrderId } from '@/lib/admin/selected-order';
import {
  ExportMenu,
  PeriodFilter,
  dateFilterOptions,
  type DateFilter,
  type ExportFormat,
} from '@/components/admin/orders/orders-toolbar';
import type { OrderStatus } from '@/lib/db/schema';

const statusTabs: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'Semua' },
  { value: 'pending_payment', label: 'Dipesan' },
  { value: 'processing', label: 'Dibayar' },
  { value: 'shipped', label: 'Dikirim' },
  { value: 'delivered', label: 'Selesai' },
];

const ORDERS_PAGE_SIZE = 20;


// API Types
interface ApiOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  trackingNumber: string | null;
  trackingCourier?: string | null;
  trackingShipmentId?: string | null;
  shippingMethod?: string | null;
  shippedAt: string | null;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  discountCents: number;
  totalCents: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  shippingFirstName: string;
  shippingLastName: string;
  shippingPhone: string | null;
  shippingCountryCode?: string | null;
  shippingAddress1: string;
  shippingAddress2: string | null;
  shippingCity: string;
  shippingState: string | null;
  shippingPostalCode: string;
  shippingCountry: string;
  notes: string | null;
  customer: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
  };
  items: Array<{
    id: string;
    productId: string;
    variantId: string | null;
    name: string;
    quantity: number;
    priceCents: number;
    product: {
      id: string;
      name: string;
      slug: string;
      images: string[] | null;
    };
    variant: { id: string; name: string } | null;
  }>;
  payments: Array<{
    id: string;
    status: 'pending' | 'paid' | 'failed' | 'expired';
    amountCents: number;
    provider: string;
    paymentMethod: string | null;
    paidAt: string | null;
  }>;
}

// Fetch orders from API
async function fetchOrders(params: {
  status?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ orders: ApiOrder[]; total: number; page: number; pageSize: number; totalPages: number }> {
  const searchParams = new URLSearchParams();
  if (params.status) searchParams.set('status', params.status);
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.pageSize) searchParams.set('pageSize', params.pageSize.toString());

  const response = await fetch(`/api/orders?${searchParams.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
}

// The status filter is read from the URL in the browser (useSearchParams)
// rather than from the page's `searchParams` prop. Reading it on the server
// made this route dynamic: every visit was a serverless render that the
// router had to wait for, and the sidebar link couldn't be prefetched. Read
// client-side, the page is prerendered as static, served from the CDN and
// prefetched, so navigating here is instant. useSearchParams needs a Suspense
// boundary for that prerender; its fallback is the page skeleton.
export default function OrdersPage() {
  return (
    <Suspense fallback={<OrdersPageSkeleton />}>
      <OrdersPageContent />
    </Suspense>
  );
}

function OrdersPageSkeleton() {
  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex items-start justify-between mb-8 flex-shrink-0">
        <PageHeader title="Pesanan" subtitle="Kelola dan pantau pesanan pelanggan" />
      </div>
      <div className="flex gap-6 flex-1 min-h-0">
        <div className="w-[400px] flex-shrink-0 flex flex-col bg-white rounded-2xl">
          <div className="p-4 pb-0 space-y-3">
            <div className="h-[38px] bg-neutral-100 rounded-lg" />
            <div className="h-[42px] border border-neutral-200 rounded-lg" />
          </div>
          <OrderListSkeleton />
        </div>
        <div className="flex-1 min-w-0 bg-white rounded-2xl" />
      </div>
    </div>
  );
}

function OrdersPageContent() {
  const queryClient = useQueryClient();
  
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(readSelectedOrderId);
  // Deep links from the dashboard, e.g. /admin/orders?status=processing
  const initialStatus = useSearchParams().get('status');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>(() =>
    statusTabs.some((t) => t.value === initialStatus) ? (initialStatus as OrderStatus) : '',
  );
  const [dateFilter, setDateFilter] = useState<DateFilter>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  // Fetch orders from real API, paged via infinite scroll
  const {
    data,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['admin-orders', statusFilter],
    queryFn: ({ pageParam }) =>
      fetchOrders({
        status: statusFilter || undefined,
        page: pageParam,
        pageSize: ORDERS_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });

  const orders = data?.pages.flatMap((p) => p.orders) ?? [];

  // Sentinel for infinite scroll — fetches the next page once it enters view
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '150px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Client-side filtering for date and search (API handles status)
  const filteredOrders = orders.filter((order) => {
    // Date filter
    if (dateFilter) {
      const orderDate = new Date(order.createdAt);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      if (dateFilter === 'today') {
        if (orderDate < today) return false;
      } else if (dateFilter === 'this_week') {
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        if (orderDate < startOfWeek) return false;
      } else if (dateFilter === 'this_month') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        if (orderDate < startOfMonth) return false;
      }
    }
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const customerName = `${order.customer.firstName} ${order.customer.lastName}`.toLowerCase();
      return (
        order.orderNumber.toLowerCase().includes(query) ||
        customerName.includes(query) ||
        order.customer.email.toLowerCase().includes(query)
      );
    }
    return true;
  });

  // The order shown on the right. The admin's pick (or the one remembered from
  // last time) wins while it's in the visible list; otherwise — first visit,
  // or it's filtered out / not loaded — fall back to the first order, so the
  // detail pane is never empty when there are orders to show.
  const activeOrderId = filteredOrders.some((o) => o.id === selectedOrderId)
    ? selectedOrderId
    : filteredOrders[0]?.id ?? null;
  const selectedOrder = activeOrderId ? orders.find((o) => o.id === activeOrderId) ?? null : null;

  const selectOrder = (id: string) => {
    setSelectedOrderId(id);
    storeSelectedOrderId(id);
  };

  // Calculate date range from dateFilter
  const getDateRange = (): { startDate?: string; endDate?: string } => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (dateFilter) {
      case 'today':
        return {
          startDate: today.toISOString().slice(0, 10),
          endDate: today.toISOString().slice(0, 10),
        };
      case 'this_week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        return {
          startDate: startOfWeek.toISOString().slice(0, 10),
        };
      case 'this_month':
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return {
          startDate: startOfMonth.toISOString().slice(0, 10),
        };
      default:
        return {};
    }
  };

  // Export orders
  const handleExport = async (format: ExportFormat) => {
    setIsExporting(true);
    
    try {
      const params = new URLSearchParams({ format });
      const { startDate, endDate } = getDateRange();
      
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      if (statusFilter) params.set('status', statusFilter);
      
      const response = await fetch(`/api/orders/export?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to export orders');
      }
      
      const blob = await response.blob();
      const contentDisposition = response.headers.get('Content-Disposition');
      const defaultFilename = `orders.${format === 'csv' ? 'csv' : 'xlsx'}`;
      const extractedFilename = contentDisposition?.split('filename=')[1]?.replace(/"/g, '') ?? '';
      const filename = extractedFilename || defaultFilename;
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Gagal mengekspor pesanan');
    } finally {
      setIsExporting(false);
    }
  };

  const exportScope = [
    statusTabs.find((t) => t.value === statusFilter)?.label ?? 'Semua',
    dateFilter ? dateFilterOptions.find((o) => o.value === dateFilter)?.label : 'semua periode',
  ].join(' · ');

  // Handle status update success
  const handleStatusUpdateSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
  }, [queryClient]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Page Header */}
      <div className="flex items-start justify-between mb-8 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Pesanan</h1>
          <p className="text-sm text-neutral-500 mt-1">Kelola dan pantau pesanan pelanggan</p>
        </div>
        
        <div className="flex items-center gap-3">
          <PeriodFilter value={dateFilter} onChange={setDateFilter} />
          <ExportMenu onExport={handleExport} isExporting={isExporting} scope={exportScope} />
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* Left: Order List */}
        <div className="w-[400px] flex-shrink-0 flex flex-col bg-white rounded-2xl">
          {/* Filters */}
          <div className="p-4 pb-0 space-y-3">
            {/* Status Tabs */}
            <div className="flex gap-1 p-1 bg-neutral-100 rounded-lg">
              {statusTabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setStatusFilter(tab.value)}
                  className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md transition-all ${
                    statusFilter === tab.value
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            
            {/* Search */}
            <div className="relative">
              <Icon icon="solar:magnifer-linear" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="search"
                placeholder="Cari pesanan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-inset focus:ring-neutral-900 transition-colors"
              />
            </div>
          </div>

          {/* Loading State */}
          {isLoading && <OrderListSkeleton />}

          {/* Error State */}
          {error && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Icon icon="solar:danger-triangle-linear" className="w-8 h-8 text-red-400 mx-auto mb-2" />
                <p className="text-sm text-red-600">Gagal memuat pesanan</p>
                <button 
                  onClick={() => refetch()}
                  className="mt-2 text-sm text-neutral-600 hover:text-neutral-900 underline"
                >
                  Coba lagi
                </button>
              </div>
            </div>
          )}

          {/* Order List */}
          {!isLoading && !error && (
            <div className="flex-1 overflow-y-auto p-4 pt-3">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-8">
                  <Icon icon="solar:inbox-linear" className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
                  <p className="text-neutral-500 text-sm">Tidak ada pesanan</p>
                </div>
              ) : (
                <>
                  {filteredOrders.map((order) => (
                    <OrderListItem
                      key={order.id}
                      order={order}
                      isSelected={activeOrderId === order.id}
                      onClick={() => selectOrder(order.id)}
                    />
                  ))}
                  {/* Infinite scroll sentinel */}
                  <div ref={loadMoreRef} className="flex items-center justify-center py-4">
                    {isFetchingNextPage && (
                      <Icon icon="solar:spinner-line" className="w-5 h-5 text-neutral-400 animate-spin" />
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right: Order Detail */}
        <div className="flex-1 min-w-0 bg-white rounded-2xl flex flex-col min-h-0">
          {/* Nothing while loading: the first order is auto-selected as soon
              as the list arrives, so an interim "Pilih Pesanan" would flash. */}
          {!isLoading && (
            <OrderDetail
              order={selectedOrder}
              onStatusUpdate={handleStatusUpdateSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
