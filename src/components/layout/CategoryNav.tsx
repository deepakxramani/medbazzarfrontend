import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutGrid } from 'lucide-react';
import { getData, postData } from '@/services/api';
import type { Category, SubCategory } from '@/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function CategoryNav() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCache, setSubCache] = useState<Record<string, SubCategory[]>>({});
  const [loadingSub, setLoadingSub] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getData<Category[]>('userinterface/display_all_category').then((res) => {
      if (active && res.ok && res.status && Array.isArray(res.data)) {
        setCategories(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const loadSubCategories = useCallback(
    async (categoryid: string | number) => {
      const key = String(categoryid);
      if (subCache[key]) return;
      setLoadingSub(key);
      const res = await postData<SubCategory[]>(
        'userinterface/fetch_all_subcategory_by_categoryid',
        { categoryid },
      );
      if (res.ok && res.status && Array.isArray(res.data)) {
        setSubCache((prev) => ({ ...prev, [key]: res.data }));
      } else {
        setSubCache((prev) => ({ ...prev, [key]: [] }));
      }
      setLoadingSub(null);
    },
    [subCache],
  );

  if (categories.length === 0) return null;

  return (
    <nav
      className="hidden md:block border-b border-border bg-white"
      aria-label="Product categories"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center gap-1 overflow-x-auto scrollbar-hide h-11">
        <button
          type="button"
          onClick={() => navigate('/filterpage')}
          className="inline-flex items-center gap-1.5 shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-primary bg-primary-soft hover:bg-emerald-100 transition-colors mr-1"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          All Products
        </button>

        {categories.map((cat) => {
          const key = String(cat.categoryid);
          const subs = subCache[key] || [];
          return (
            <DropdownMenu
              key={key}
              onOpenChange={(open) => {
                if (open) loadSubCategories(cat.categoryid);
              }}
            >
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-primary transition-colors focus:outline-none"
                >
                  {cat.categoryname}
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                <DropdownMenuItem
                  className="font-semibold text-primary"
                  onClick={() => navigate(`/filterpage?category=${encodeURIComponent(key)}`)}
                >
                  View all {cat.categoryname}
                </DropdownMenuItem>
                {loadingSub === key ? (
                  <div className="px-2.5 py-2 text-xs text-muted-foreground">Loading...</div>
                ) : subs.length > 0 ? (
                  subs.map((sub) => (
                    <DropdownMenuItem
                      key={sub.subcategoryid}
                      onClick={() =>
                        navigate(
                          `/filterpage?category=${encodeURIComponent(key)}&subcategory=${encodeURIComponent(String(sub.subcategoryid))}`,
                        )
                      }
                    >
                      {sub.subcategoryname}
                    </DropdownMenuItem>
                  ))
                ) : (
                  <div className="px-2.5 py-2 text-xs text-muted-foreground">
                    Browse all items in this category
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        })}
      </div>
    </nav>
  );
}
