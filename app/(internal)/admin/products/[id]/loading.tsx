import { PageHeader, ProductFormSkeleton } from '@/components/admin/skeletons';

// This route is dynamic (one page per product id), so the router can't
// prefetch it in full. With a loading state it can prefetch this shell and
// switch pages immediately, instead of waiting on the server first. It is
// the same skeleton the page shows while the product query loads.
export default function EditProductLoading() {
  return (
    <div>
      <div className="mb-8">
        <PageHeader title="Edit Produk" subtitle="Ubah informasi produk" />
      </div>
      <ProductFormSkeleton />
    </div>
  );
}
