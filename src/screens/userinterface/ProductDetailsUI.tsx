import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ChevronRight, PackageX, ArrowLeft } from 'lucide-react';
import { getData } from '@/services/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { ProductDetail } from '@/types';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { ProductGallery } from '@/components/storefront/ProductGallery';
import { ProductInfo } from '@/components/storefront/ProductInfo';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailsUI() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const stateItem = (location.state as { data?: ProductDetail } | null)?.data;
  const idFromUrl = searchParams.get('id');

  const [product, setProduct] = useState<ProductDetail | null>(stateItem ?? null);
  const [loading, setLoading] = useState(!stateItem && Boolean(idFromUrl));

  useDocumentTitle(product?.productname || 'Product Details');

  // If user reloads or opens a shared link without router state, try looking up by ?id=
  useEffect(() => {
    if (stateItem) {
      setProduct(stateItem);
      setLoading(false);
      return;
    }
    if (!idFromUrl) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    getData<ProductDetail[]>('productdetails/display_all_product_details', {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.ok && res.status && Array.isArray(res.data)) {
          const found = res.data.find(
            (p) => String(p.productdetailid) === String(idFromUrl),
          );
          setProduct(found || null);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [stateItem, idFromUrl]);

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/filterpage" className="hover:text-primary transition-colors">
            Products
          </Link>
          {product && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground truncate max-w-[200px]">
                {product.productname}
              </span>
            </>
          )}
        </nav>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <Skeleton className="h-[400px] w-full rounded-2xl" />
            </div>
            <div className="lg:col-span-7 space-y-4 rounded-2xl border border-border bg-white p-6">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-56" />
            </div>
          </div>
        ) : !product ? (
          <EmptyState
            icon={<PackageX className="h-7 w-7" />}
            title="Product not found"
            description="This product link may have expired or is no longer available. Browse our catalog to find similar healthcare essentials."
            action={
              <Button asChild>
                <Link to="/filterpage">
                  <ArrowLeft className="h-4 w-4" />
                  Browse All Products
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <ProductGallery product={product} />
            </div>
            <div className="lg:col-span-7">
              <ProductInfo product={product} />
            </div>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
