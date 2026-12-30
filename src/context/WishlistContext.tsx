import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/lib/constants';
import { safeJsonParse } from '@/lib/utils';
import type { ProductDetail } from '@/types';

interface WishlistContextValue {
  items: Record<string, ProductDetail>;
  itemList: ProductDetail[];
  count: number;
  isWishlisted: (productdetailid: number | string) => boolean;
  toggleWishlist: (product: ProductDetail) => boolean;
  removeFromWishlist: (productdetailid: number | string) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<string, ProductDetail>>(() =>
    safeJsonParse<Record<string, ProductDetail>>(STORAGE_KEYS.WISHLIST, {}),
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const isWishlisted = useCallback(
    (id: number | string) => Boolean(items[String(id)]),
    [items],
  );

  const toggleWishlist = useCallback((product: ProductDetail) => {
    const key = String(product.productdetailid);
    let added = false;
    setItems((prev) => {
      if (prev[key]) {
        const next = { ...prev };
        delete next[key];
        added = false;
        return next;
      }
      added = true;
      return { ...prev, [key]: product };
    });
    return added;
  }, []);

  const removeFromWishlist = useCallback((id: number | string) => {
    const key = String(id);
    setItems((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const clearWishlist = useCallback(() => {
    setItems({});
  }, []);

  const value = useMemo<WishlistContextValue>(() => {
    const itemList = Object.values(items);
    return {
      items,
      itemList,
      count: itemList.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    };
  }, [items, isWishlisted, toggleWishlist, removeFromWishlist, clearWishlist]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a <WishlistProvider>');
  return ctx;
}
