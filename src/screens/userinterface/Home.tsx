import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  Clock,
  Tag,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { getData, postData } from "@/services/api";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import type { Banner, Brand, Category, Concern, ProductDetail } from "@/types";
import { StorefrontLayout } from "@/components/layout/StorefrontLayout";
import { HeroCarousel } from "@/components/storefront/HeroCarousel";
import { BrandStrip } from "@/components/storefront/BrandStrip";
import { CategoryStrip } from "@/components/storefront/CategoryStrip";
import { ConcernStrip } from "@/components/storefront/ConcernStrip";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Carousel } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
      {actionLabel && onAction && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onAction}
          className="text-primary hover:bg-primary-soft shrink-0"
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

function SectionError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-red-200 bg-destructive-soft px-4 py-3 text-sm text-destructive">
      <span className="inline-flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" />
        {message}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="bg-white"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Retry
      </Button>
    </div>
  );
}

export default function Home() {
  useDocumentTitle();
  const navigate = useNavigate();

  const banners = useAsync<Banner[]>(
    () => postData("userinterface/show_all_banners", { bannertype: "General" }),
    [],
  );
  const brands = useAsync<Brand[]>(
    () => getData("userinterface/show_all_brands"),
    [],
  );
  const categories = useAsync<Category[]>(
    () => getData("userinterface/display_all_category"),
    [],
  );
  const deals = useAsync<ProductDetail[]>(
    () =>
      postData("userinterface/display_all_product_details_by_offer", {
        offertype: "deal of the day!",
      }),
    [],
  );
  const concerns = useAsync<Concern[]>(
    () => getData("userinterface/display_all_concerns"),
    [],
  );

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8 space-y-10 sm:space-y-14">
        {/* Hero Intro Strip */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 text-white p-6 sm:p-10 shadow-lg">
          <div
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="absolute -left-20 -bottom-24 h-64 w-64 rounded-full bg-teal-300/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Trusted Online Pharmacy
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold leading-tight tracking-tight">
                Healthcare essentials delivered to your doorstep.
              </h1>
              <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
                Shop genuine medicines, wellness supplements, personal care, and
                daily healthcare products from top trusted brands.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  size="lg"
                  onClick={() => navigate("/filterpage")}
                  className="bg-white text-emerald-900 hover:bg-emerald-50"
                >
                  Shop All Products
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => navigate("/filterpage?discounted=1")}
                  className="border border-white/30 text-white hover:bg-white/10 hover:text-white"
                >
                  <Tag className="h-4 w-4" />
                  Today&apos;s Deals
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              {[
                { icon: ShieldCheck, label: "Genuine", value: "100%" },
                { icon: Truck, label: "Free Ship", value: "₹499+" },
                { icon: Clock, label: "Delivery", value: "1–3 Days" },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-3.5 sm:p-4 text-center min-w-[92px]"
                >
                  <Icon className="mx-auto h-5 w-5 text-emerald-200 mb-1.5" />
                  <p className="text-base sm:text-lg font-extrabold leading-none">
                    {value}
                  </p>
                  <p className="text-[11px] text-emerald-100 mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Promotional Banners */}
        {(banners.loading || banners.data.length > 0 || banners.error) && (
          <section>
            {banners.loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="aspect-[16/9] rounded-2xl" />
                ))}
              </div>
            ) : banners.error ? (
              <SectionError message={banners.error} onRetry={banners.refetch} />
            ) : (
              <HeroCarousel banners={banners.data} />
            )}
          </section>
        )}

        {/* Categories */}
        <section>
          <SectionHeader
            title="Browse by Category"
            subtitle="Explore essentials organized for your family's needs"
            actionLabel="View all"
            onAction={() => navigate("/filterpage")}
          />
          {categories.loading ? (
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-36 w-36 shrink-0 rounded-2xl" />
              ))}
            </div>
          ) : categories.error ? (
            <SectionError
              message={categories.error}
              onRetry={categories.refetch}
            />
          ) : (
            <CategoryStrip categories={categories.data} />
          )}
        </section>

        {/* Deal of the Day */}
        <section>
          <SectionHeader
            title="Deal of the Day"
            subtitle="Handpicked offers with the best savings today"
            actionLabel="All deals"
            onAction={() => navigate("/filterpage?discounted=1")}
          />
          {deals.loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-2xl border border-border bg-white p-3"
                >
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-8 w-full rounded-lg" />
                </div>
              ))}
            </div>
          ) : deals.error ? (
            <SectionError message={deals.error} onRetry={deals.refetch} />
          ) : deals.data.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No deals available right now. Explore our full catalog instead.
              </p>
              <Button asChild size="sm" className="mt-3">
                <Link to="/filterpage">Browse Catalog</Link>
              </Button>
            </div>
          ) : (
            <Carousel scrollStep={320} ariaLabel="Deal of the day products">
              {deals.data.map((product) => (
                <div
                  key={product.productdetailid}
                  className="snap-start shrink-0 w-[215px] sm:w-[235px]"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </Carousel>
          )}
        </section>

        {/* Brands */}
        <section>
          <SectionHeader
            title="Shop by Brand"
            subtitle="Authentic healthcare & wellness brands you trust"
            actionLabel="Explore"
            onAction={() => navigate("/filterpage")}
          />
          {brands.loading ? (
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-28 shrink-0 rounded-2xl" />
              ))}
            </div>
          ) : brands.error ? (
            <SectionError message={brands.error} onRetry={brands.refetch} />
          ) : (
            <BrandStrip brands={brands.data} />
          )}
        </section>

        {/* Shop by Concern */}
        <section>
          <SectionHeader
            title="Shop by Health Concern"
            subtitle="Find targeted solutions curated for everyday wellness"
          />
          {concerns.loading ? (
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-36 w-36 shrink-0 rounded-2xl" />
              ))}
            </div>
          ) : concerns.error ? (
            <SectionError message={concerns.error} onRetry={concerns.refetch} />
          ) : (
            <ConcernStrip concerns={concerns.data} />
          )}
        </section>
      </div>
    </StorefrontLayout>
  );
}
