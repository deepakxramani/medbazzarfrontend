import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  LayoutGrid,
  List,
  Search,
  X,
  PackageSearch,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { getData, postData } from '@/services/api';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getDiscountPercent, getEffectivePrice, formatCurrency } from '@/lib/utils';
import type {
  Brand,
  Category,
  Concern,
  FilterState,
  ProductDetail,
  SortOption,
  SubCategory,
} from '@/types';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { FilterSidebar } from '@/components/storefront/FilterSidebar';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';

const PAGE_STEP = 12;

function parseListParam(params: URLSearchParams, key: string): string[] {
  const val = params.get(key);
  if (!val) return [];
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseNumberParam(params: URLSearchParams, key: string): number | null {
  const val = params.get(key);
  if (val === null || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export default function FilterPage() {
  useDocumentTitle('Browse Products');
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Support legacy navigate('/filterpage', { state: { categoryid, pattern } })
  const legacyState = location.state as { categoryid?: string | number; pattern?: string } | null;

  const [allProducts, setAllProducts] = useState<ProductDetail[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [concerns, setConcerns] = useState<Concern[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  // Derive FilterState cleanly from URL search params
  const filters = useMemo<FilterState>(() => {
    const q = searchParams.get('q') ?? (legacyState?.pattern || '');
    const catList = parseListParam(searchParams, 'category');
    if (catList.length === 0 && legacyState?.categoryid) {
      catList.push(String(legacyState.categoryid));
    }
    const sortRaw = searchParams.get('sort') as SortOption | null;
    const validSorts: SortOption[] = [
      'relevance',
      'price_asc',
      'price_desc',
      'discount_desc',
      'name_asc',
    ];
    return {
      search: q,
      categoryIds: catList,
      subCategoryIds: parseListParam(searchParams, 'subcategory'),
      brandIds: parseListParam(searchParams, 'brand'),
      concernIds: parseListParam(searchParams, 'concern'),
      offerTypes: parseListParam(searchParams, 'offer'),
      minPrice: parseNumberParam(searchParams, 'min'),
      maxPrice: parseNumberParam(searchParams, 'max'),
      onlyDiscounted: searchParams.get('discounted') === '1',
      sortBy: sortRaw && validSorts.includes(sortRaw) ? sortRaw : 'relevance',
    };
  }, [searchParams, legacyState?.categoryid, legacyState?.pattern]);

  const [localSearch, setLocalSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(localSearch, 250);

  // Sync external URL query change into input
  useEffect(() => {
    setLocalSearch(filters.search);
  }, [filters.search]);

  const updateParams = useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutate(next);
          return next;
        },
        { replace: true },
      );
      setVisibleCount(PAGE_STEP);
    },
    [setSearchParams],
  );

  // Push debounced search text to URL
  useEffect(() => {
    const current = searchParams.get('q') || '';
    if (debouncedSearch.trim() === current) return;
    updateParams((next) => {
      const q = debouncedSearch.trim();
      if (q) next.set('q', q);
      else next.delete('q');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Load catalog & facets in parallel with robust error handling
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      postData<ProductDetail[]>(
        'userinterface/display_all_productdetail_by_category',
        { categoryid: null, pattern: null },
      ),
      getData<Category[]>('userinterface/display_all_category'),
      getData<Brand[]>('userinterface/show_all_brands'),
      getData<Concern[]>('userinterface/display_all_concerns'),
      getData<SubCategory[]>('subcategory/display_all_subcategory'),
    ])
      .then(async ([prodRes, catRes, brandRes, concernRes, subRes]) => {
        if (!active) return;

        let products: ProductDetail[] =
          prodRes.ok && prodRes.status && Array.isArray(prodRes.data) ? prodRes.data : [];

        // Graceful fallback if primary endpoint fails or returns empty
        if (products.length === 0) {
          const fallbackRes = await getData<ProductDetail[]>(
            'productdetails/display_all_product_details',
          );
          if (!active) return;
          if (fallbackRes.ok && fallbackRes.status && Array.isArray(fallbackRes.data)) {
            products = fallbackRes.data;
          } else if (fallbackRes.error || prodRes.error) {
            setError(
              prodRes.error ||
                fallbackRes.error ||
                prodRes.message ||
                'Could not load products.',
            );
          }
        }

        // Deduplicate by productdetailid
        const uniqueMap = new Map<string, ProductDetail>();
        for (const p of products) {
          if (p && p.productdetailid !== undefined) {
            uniqueMap.set(String(p.productdetailid), p);
          }
        }
        setAllProducts(Array.from(uniqueMap.values()));

        if (catRes.ok && catRes.status && Array.isArray(catRes.data)) setCategories(catRes.data);
        if (brandRes.ok && brandRes.status && Array.isArray(brandRes.data)) setBrands(brandRes.data);
        if (concernRes.ok && concernRes.status && Array.isArray(concernRes.data))
          setConcerns(concernRes.data);
        if (subRes.ok && subRes.status && Array.isArray(subRes.data))
          setSubCategories(subRes.data);
      })
      .catch(() => {
        if (active) setError('Unable to load products. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  // Compute global price bounds for placeholder hints
  const priceBounds = useMemo(() => {
    if (allProducts.length === 0) return { min: 0, max: 0 };
    const prices = allProducts.map(getEffectivePrice).filter((p) => p > 0);
    if (prices.length === 0) return { min: 0, max: 0 };
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [allProducts]);

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    const list = allProducts.filter((item) => {
      if (q) {
        const haystack = [
          item.productname,
          item.productsubname,
          item.brandname,
          item.categoryname,
          item.subcategoryname,
          item.concernname,
          item.type,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (
        filters.categoryIds.length > 0 &&
        !filters.categoryIds.includes(String(item.categoryid ?? ''))
      ) {
        return false;
      }

      if (
        filters.subCategoryIds.length > 0 &&
        !filters.subCategoryIds.includes(String(item.subcategoryid ?? ''))
      ) {
        return false;
      }

      if (
        filters.brandIds.length > 0 &&
        !filters.brandIds.includes(String(item.brandid ?? ''))
      ) {
        return false;
      }

      if (
        filters.concernIds.length > 0 &&
        !filters.concernIds.includes(String(item.concernid ?? ''))
      ) {
        return false;
      }

      if (filters.offerTypes.length > 0) {
        const itemOffer = (item.offertype || '').toLowerCase();
        if (!filters.offerTypes.some((o) => o.toLowerCase() === itemOffer)) {
          return false;
        }
      }

      const effPrice = getEffectivePrice(item);
      if (filters.minPrice !== null && effPrice < filters.minPrice) return false;
      if (filters.maxPrice !== null && effPrice > filters.maxPrice) return false;

      if (filters.onlyDiscounted && getDiscountPercent(item) <= 0) return false;

      return true;
    });

    switch (filters.sortBy) {
      case 'price_asc':
        return [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      case 'price_desc':
        return [...list].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      case 'discount_desc':
        return [...list].sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
      case 'name_asc':
        return [...list].sort((a, b) =>
          (a.productname || '').localeCompare(b.productname || ''),
        );
      default:
        return list;
    }
  }, [allProducts, filters]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  );

  // Filter manipulation helpers
  const paramKeyMap = {
    categoryIds: 'category',
    subCategoryIds: 'subcategory',
    brandIds: 'brand',
    concernIds: 'concern',
    offerTypes: 'offer',
  } as const;

  const handleToggleValue = useCallback(
    (
      field: 'categoryIds' | 'subCategoryIds' | 'brandIds' | 'concernIds' | 'offerTypes',
      value: string,
    ) => {
      const paramKey = paramKeyMap[field];
      updateParams((next) => {
        const current = parseListParam(next, paramKey);
        const exists = current.includes(value);
        const updated = exists ? current.filter((v) => v !== value) : [...current, value];
        if (updated.length > 0) next.set(paramKey, updated.join(','));
        else next.delete(paramKey);
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [updateParams],
  );

  const handlePriceChange = useCallback(
    (min: number | null, max: number | null) => {
      updateParams((next) => {
        if (min !== null && Number.isFinite(min)) next.set('min', String(min));
        else next.delete('min');
        if (max !== null && Number.isFinite(max)) next.set('max', String(max));
        else next.delete('max');
      });
    },
    [updateParams],
  );

  const handleToggleDiscounted = useCallback(() => {
    updateParams((next) => {
      if (next.get('discounted') === '1') next.delete('discounted');
      else next.set('discounted', '1');
    });
  }, [updateParams]);

  const handleSortChange = (val: string) => {
    updateParams((next) => {
      if (val && val !== 'relevance') next.set('sort', val);
      else next.delete('sort');
    });
  };

  const handleReset = useCallback(() => {
    setLocalSearch('');
    setSearchParams(new URLSearchParams(), { replace: true });
    setVisibleCount(PAGE_STEP);
  }, [setSearchParams]);

  // Build active filter chips for clear visibility & one-click removal
  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];
    if (filters.search) {
      chips.push({
        key: 'search',
        label: `"${filters.search}"`,
        onRemove: () => {
          setLocalSearch('');
          updateParams((n) => n.delete('q'));
        },
      });
    }
    for (const id of filters.categoryIds) {
      const name =
        categories.find((c) => String(c.categoryid) === id)?.categoryname || `Category #${id}`;
      chips.push({
        key: `cat-${id}`,
        label: name,
        onRemove: () => handleToggleValue('categoryIds', id),
      });
    }
    for (const id of filters.subCategoryIds) {
      const name =
        subCategories.find((s) => String(s.subcategoryid) === id)?.subcategoryname ||
        `Subcategory #${id}`;
      chips.push({
        key: `sub-${id}`,
        label: name,
        onRemove: () => handleToggleValue('subCategoryIds', id),
      });
    }
    for (const id of filters.brandIds) {
      const name = brands.find((b) => String(b.brandid) === id)?.brandname || `Brand #${id}`;
      chips.push({
        key: `brand-${id}`,
        label: name,
        onRemove: () => handleToggleValue('brandIds', id),
      });
    }
    for (const id of filters.concernIds) {
      const name =
        concerns.find((c) => String(c.concernid) === id)?.concernname || `Concern #${id}`;
      chips.push({
        key: `concern-${id}`,
        label: name,
        onRemove: () => handleToggleValue('concernIds', id),
      });
    }
    for (const offer of filters.offerTypes) {
      chips.push({
        key: `offer-${offer}`,
        label: offer,
        onRemove: () => handleToggleValue('offerTypes', offer),
      });
    }
    if (filters.minPrice !== null || filters.maxPrice !== null) {
      const label =
        filters.minPrice !== null && filters.maxPrice !== null
          ? `${formatCurrency(filters.minPrice)} – ${formatCurrency(filters.maxPrice)}`
          : filters.minPrice !== null
            ? `From ${formatCurrency(filters.minPrice)}`
            : `Up to ${formatCurrency(filters.maxPrice)}`;
      chips.push({
        key: 'price',
        label,
        onRemove: () => handlePriceChange(null, null),
      });
    }
    if (filters.onlyDiscounted) {
      chips.push({
        key: 'discounted',
        label: 'Discounted Only',
        onRemove: handleToggleDiscounted,
      });
    }
    return chips;
  }, [
    filters,
    categories,
    subCategories,
    brands,
    concerns,
    handleToggleValue,
    handlePriceChange,
    handleToggleDiscounted,
    updateParams,
  ]);

  const activeCount = activeChips.length;

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-foreground">All Products</span>
        </nav>

        {/* Page heading & quick stats */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
              {filters.categoryIds.length === 1
                ? categories.find((c) => String(c.categoryid) === filters.categoryIds[0])
                    ?.categoryname || 'Products'
                : filters.search
                  ? `Results for "${filters.search}"`
                  : 'Explore Products'}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? 'Loading healthcare catalog...'
                : `Showing ${displayedProducts.length} of ${filteredProducts.length} ${
                    filteredProducts.length === 1 ? 'product' : 'products'
                  }`}
            </p>
          </div>

          {/* Inline search refinement */}
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Refine within results..."
              className="pl-9 pr-8 bg-white"
              aria-label="Refine product search"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-start gap-6">
          {/* Desktop sticky sidebar */}
          <aside className="hidden lg:block w-72 shrink-0 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-border bg-white p-5 shadow-[var(--shadow-card)]">
            <FilterSidebar
              filters={filters}
              categories={categories}
              subCategories={subCategories}
              brands={brands}
              concerns={concerns}
              priceBounds={priceBounds}
              onToggleValue={handleToggleValue}
              onPriceChange={handlePriceChange}
              onToggleDiscounted={handleToggleDiscounted}
              onReset={handleReset}
              activeCount={activeCount}
            />
          </aside>

          {/* Main results area */}
          <div className="flex-1 min-w-0 space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white px-4 py-3 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  {activeCount > 0 && (
                    <Badge variant="default" className="ml-0.5 px-1.5 py-0 text-[10px]">
                      {activeCount}
                    </Badge>
                  )}
                </Button>

                <span className="hidden sm:inline text-xs font-medium text-muted-foreground">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <Select value={filters.sortBy} onValueChange={handleSortChange}>
                  <SelectTrigger className="h-8 w-[170px] text-xs" aria-label="Sort products">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance">Sort: Relevance</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                    <SelectItem value="discount_desc">Biggest Discount</SelectItem>
                    <SelectItem value="name_asc">Name: A to Z</SelectItem>
                  </SelectContent>
                </Select>

                <div className="hidden sm:flex items-center rounded-lg border border-border bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`rounded-md p-1.5 transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`rounded-md p-1.5 transition-colors ${
                      viewMode === 'list'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary hover:bg-emerald-100 transition-colors"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-semibold text-muted-foreground hover:text-destructive underline underline-offset-2 ml-1"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Content States */}
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="space-y-3 rounded-2xl border border-border bg-white p-3">
                    <Skeleton className="aspect-square rounded-xl" />
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-8 w-full rounded-lg" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <EmptyState
                icon={<AlertCircle className="h-7 w-7 text-destructive" />}
                title="Couldn't load products"
                description={error}
                action={
                  <Button onClick={() => setReloadTick((t) => t + 1)}>
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </Button>
                }
              />
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                icon={<PackageSearch className="h-7 w-7" />}
                title="No matching products found"
                description="Try removing a filter, expanding your price range, or searching with a different keyword."
                action={
                  <Button onClick={handleReset}>
                    <RotateCcw className="h-4 w-4" />
                    Reset All Filters
                  </Button>
                }
              />
            ) : (
              <>
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4'
                      : 'flex flex-col gap-3'
                  }
                >
                  {displayedProducts.map((product) => (
                    <ProductCard
                      key={product.productdetailid}
                      product={product}
                      layout={viewMode}
                    />
                  ))}
                </div>

                {/* Load more pagination */}
                {visibleCount < filteredProducts.length && (
                  <div className="pt-4 text-center">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => setVisibleCount((n) => n + PAGE_STEP)}
                    >
                      Load More ({filteredProducts.length - visibleCount} remaining)
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <SheetContent side="left" className="w-[320px] max-w-[90vw] p-0">
          <SheetHeader>
            <SheetTitle>Filter Products</SheetTitle>
            <SheetDescription>Narrow results by category, brand, price, and more.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-5">
            <FilterSidebar
              filters={filters}
              categories={categories}
              subCategories={subCategories}
              brands={brands}
              concerns={concerns}
              priceBounds={priceBounds}
              onToggleValue={handleToggleValue}
              onPriceChange={handlePriceChange}
              onToggleDiscounted={handleToggleDiscounted}
              onReset={handleReset}
              activeCount={activeCount}
            />
          </div>
          <div className="border-t border-border p-4 bg-slate-50 flex items-center gap-2">
            <Button variant="outline" className="flex-1" onClick={handleReset}>
              Clear
            </Button>
            <Button className="flex-1" onClick={() => setMobileFilterOpen(false)}>
              Show {filteredProducts.length} Results
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </StorefrontLayout>
  );
}
