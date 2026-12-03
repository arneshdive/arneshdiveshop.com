import { ProductsPage } from '@/components/admin/products-page-content';

// No `searchParams` here on purpose: reading them on the server makes the
// route dynamic (a serverless render on every visit, no prefetch). The
// `?category=` deep link is read client-side inside ProductsPage instead.
export default function AdminProductsPage() {
  return <ProductsPage />;
}
