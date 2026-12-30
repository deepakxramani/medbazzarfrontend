import { useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { OFFER_TYPES } from '@/lib/constants';
import type { Brand, Category, Concern, FilterState, SubCategory } from '@/types';

interface FilterSidebarProps {
  filters: FilterState;
  categories: Category[];
  subCategories: SubCategory[];
  brands: Brand[];
  concerns: Concern[];
  priceBounds: { min: number; max: number };
  onToggleValue: (
    field: 'categoryIds' | 'subCategoryIds' | 'brandIds' | 'concernIds' | 'offerTypes',
    value: string,
  ) => void;
  onPriceChange: (min: number | null, max: number | null) => void;
  onToggleDiscounted: () => void;
  onReset: () => void;
  activeCount: number;
}

export function FilterSidebar({
  filters,
  categories,
  subCategories,
  brands,
  concerns,
  priceBounds,
  onToggleValue,
  onPriceChange,
  onToggleDiscounted,
  onReset,
  activeCount,
}: FilterSidebarProps) {
  const [brandQuery, setBrandQuery] = useState('');
  const [categoryQuery, setCategoryQuery] = useState('');

  const visibleCategories = useMemo(() => {
    const q = categoryQuery.trim().toLowerCase();
    return q
      ? categories.filter((c) => c.categoryname.toLowerCase().includes(q))
      : categories;
  }, [categories, categoryQuery]);

  const visibleBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    return q ? brands.filter((b) => b.brandname.toLowerCase().includes(q)) : brands;
  }, [brands, brandQuery]);

  const visibleSubCategories = useMemo(() => {
    if (filters.categoryIds.length === 0) return subCategories;
    return subCategories.filter((s) =>
      filters.categoryIds.includes(String(s.categoryid)),
    );
  }, [subCategories, filters.categoryIds]);

  const pricePresets = [
    { label: 'Under ₹200', min: null, max: 200 },
    { label: '₹200 – ₹500', min: 200, max: 500 },
    { label: '₹500 – ₹1,000', min: 500, max: 1000 },
    { label: 'Above ₹1,000', min: 1000, max: null },
  ];

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Filters
          </h2>
          {activeCount > 0 && <Badge variant="soft">{activeCount}</Badge>}
        </div>
        {activeCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-7 px-2 text-xs text-destructive hover:bg-destructive-soft hover:text-destructive"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        )}
      </div>

      {/* Discounted toggle */}
      <div className="py-2 border-b border-border">
        <label className="flex items-center gap-2.5 cursor-pointer py-1 text-sm font-medium text-foreground">
          <Checkbox
            checked={filters.onlyDiscounted}
            onCheckedChange={onToggleDiscounted}
          />
          <span>Discounted &amp; Offers only</span>
        </label>
      </div>

      <Accordion
        type="multiple"
        defaultValue={['categories', 'price', 'brands', 'concerns', 'offers']}
        className="w-full"
      >
        {/* Categories */}
        <AccordionItem value="categories">
          <AccordionTrigger>
            <span>
              Categories{' '}
              {filters.categoryIds.length > 0 && (
                <span className="ml-1 text-xs font-normal text-primary">
                  ({filters.categoryIds.length})
                </span>
              )}
            </span>
          </AccordionTrigger>
          <AccordionContent className="space-y-2">
            {categories.length > 5 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={categoryQuery}
                  onChange={(e) => setCategoryQuery(e.target.value)}
                  placeholder="Search categories..."
                  className="h-8 pl-8 pr-7 text-xs"
                />
                {categoryQuery && (
                  <button
                    type="button"
                    onClick={() => setCategoryQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
              {visibleCategories.length === 0 ? (
                <p className="text-xs text-muted-foreground py-1">No matching categories.</p>
              ) : (
                visibleCategories.map((cat) => {
                  const id = String(cat.categoryid);
                  return (
                    <label
                      key={id}
                      className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Checkbox
                        checked={filters.categoryIds.includes(id)}
                        onCheckedChange={() => onToggleValue('categoryIds', id)}
                      />
                      <span className="truncate">{cat.categoryname}</span>
                    </label>
                  );
                })
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Subcategories */}
        {visibleSubCategories.length > 0 && (
          <AccordionItem value="subcategories">
            <AccordionTrigger>
              <span>
                Sub-categories{' '}
                {filters.subCategoryIds.length > 0 && (
                  <span className="ml-1 text-xs font-normal text-primary">
                    ({filters.subCategoryIds.length})
                  </span>
                )}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {visibleSubCategories.map((sub) => {
                  const id = String(sub.subcategoryid);
                  return (
                    <label
                      key={id}
                      className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Checkbox
                        checked={filters.subCategoryIds.includes(id)}
                        onCheckedChange={() => onToggleValue('subCategoryIds', id)}
                      />
                      <span className="truncate">{sub.subcategoryname}</span>
                    </label>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Price Range */}
        <AccordionItem value="price">
          <AccordionTrigger>Price Range</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                placeholder={`Min (${priceBounds.min})`}
                value={filters.minPrice ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? null : Math.max(0, Number(e.target.value));
                  onPriceChange(val, filters.maxPrice);
                }}
                className="h-8 text-xs"
                aria-label="Minimum price"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input
                type="number"
                min={0}
                placeholder={`Max (${priceBounds.max})`}
                value={filters.maxPrice ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? null : Math.max(0, Number(e.target.value));
                  onPriceChange(filters.minPrice, val);
                }}
                className="h-8 text-xs"
                aria-label="Maximum price"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {pricePresets.map((preset) => {
                const active =
                  filters.minPrice === preset.min && filters.maxPrice === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      active
                        ? onPriceChange(null, null)
                        : onPriceChange(preset.min, preset.max)
                    }
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-primary bg-primary text-white'
                        : 'border-border bg-white text-slate-700 hover:border-primary hover:text-primary'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Brands */}
        <AccordionItem value="brands">
          <AccordionTrigger>
            <span>
              Brands{' '}
              {filters.brandIds.length > 0 && (
                <span className="ml-1 text-xs font-normal text-primary">
                  ({filters.brandIds.length})
                </span>
              )}
            </span>
          </AccordionTrigger>
          <AccordionContent className="space-y-2">
            {brands.length > 5 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={brandQuery}
                  onChange={(e) => setBrandQuery(e.target.value)}
                  placeholder="Search brands..."
                  className="h-8 pl-8 pr-7 text-xs"
                />
                {brandQuery && (
                  <button
                    type="button"
                    onClick={() => setBrandQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
              {visibleBrands.length === 0 ? (
                <p className="text-xs text-muted-foreground py-1">No matching brands.</p>
              ) : (
                visibleBrands.map((brand) => {
                  const id = String(brand.brandid);
                  return (
                    <label
                      key={id}
                      className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Checkbox
                        checked={filters.brandIds.includes(id)}
                        onCheckedChange={() => onToggleValue('brandIds', id)}
                      />
                      <span className="truncate">{brand.brandname}</span>
                    </label>
                  );
                })
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Health Concerns */}
        {concerns.length > 0 && (
          <AccordionItem value="concerns">
            <AccordionTrigger>
              <span>
                Health Concerns{' '}
                {filters.concernIds.length > 0 && (
                  <span className="ml-1 text-xs font-normal text-primary">
                    ({filters.concernIds.length})
                  </span>
                )}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {concerns.map((concern) => {
                  const id = String(concern.concernid);
                  return (
                    <label
                      key={id}
                      className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Checkbox
                        checked={filters.concernIds.includes(id)}
                        onCheckedChange={() => onToggleValue('concernIds', id)}
                      />
                      <span className="truncate">{concern.concernname}</span>
                    </label>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Offer Types */}
        <AccordionItem value="offers">
          <AccordionTrigger>Offers</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1.5">
              {OFFER_TYPES.map((offer) => (
                <label
                  key={offer}
                  className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Checkbox
                    checked={filters.offerTypes.includes(offer)}
                    onCheckedChange={() => onToggleValue('offerTypes', offer)}
                  />
                  <span>{offer}</span>
                </label>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
