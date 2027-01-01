import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import { safeJsonParse } from "@/lib/utils";
import type { ProductDetail } from "@/types";
import { useAuth } from "./AuthContext";
import { getData, postData } from "@/services/api";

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

function loadInitialWishlist(): Record<string, ProductDetail> {
  // If user already has a token, wait for DB sync instead of showing stale localStorage
  try {
    if (localStorage.getItem(STORAGE_KEYS.TOKEN)) return {};
  } catch {
    // Ignore storage errors
  }
  return safeJsonParse<Record<string, ProductDetail>>(STORAGE_KEYS.WISHLIST, {});
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<string, ProductDetail>>(loadInitialWishlist);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const { isUserAuthenticated, token } = useAuth();
  const isSyncedAuth = isUserAuthenticated && Boolean(token);
  const wasAuthedRef = useRef(isSyncedAuth);

  // Persist to localStorage ONLY for guest users
  useEffect(() => {
    if (isSyncedAuth) return;
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, isSyncedAuth]);

  // Sync with DB on login (merge guest items if any) and clear UI on logout
  useEffect(() => {
    if (isSyncedAuth) {
      let active = true;
      const guestIds = Object.values(
        safeJsonParse<Record<string, ProductDetail>>(STORAGE_KEYS.WISHLIST, {}),
      )
        .filter((i) => i && i.productdetailid !== undefined)
        .map((i) => i.productdetailid);

      const sync = async () => {
        const res =
          guestIds.length > 0
            ? await postData<ProductDetail[]>("wishlist/merge", {
                productdetailids: guestIds,
              })
            : await getData<ProductDetail[]>("wishlist");

        if (!active) return;
        if (res.ok && res.status && Array.isArray(res.data)) {
          const mapped: Record<string, ProductDetail> = {};
          for (const row of res.data) {
            mapped[String(row.productdetailid)] = row;
          }
          setItems(mapped);
          try {
            localStorage.removeItem(STORAGE_KEYS.WISHLIST);
          } catch {
            // Ignore storage errors
          }
        }
      };

      sync();
      wasAuthedRef.current = true;
      return () => {
        active = false;
      };
    }

    if (wasAuthedRef.current) {
      // User just logged out -> clear UI wishlist (stays safely saved in TiDB)
      setItems({});
      wasAuthedRef.current = false;
    }
  }, [isSyncedAuth, token]);

  const isWishlisted = useCallback(
    (id: number | string) => Boolean(items[String(id)]),
    [items],
  );

  const toggleWishlist = useCallback(
    (product: ProductDetail) => {
      const key = String(product.productdetailid);
      const currentlySaved = Boolean(itemsRef.current[key]);
      const added = !currentlySaved;

      setItems((prev) => {
        if (added) {
          return { ...prev, [key]: product };
        }
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });

      if (isSyncedAuth) {
        postData("wishlist/toggle", { productdetailid: product.productdetailid });
      }
      return added;
    },
    [isSyncedAuth],
  );

  const removeFromWishlist = useCallback(
    (id: number | string) => {
      const key = String(id);
      setItems((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });

      if (isSyncedAuth) {
        postData("wishlist/remove", { productdetailid: id });
      }
    },
    [isSyncedAuth],
  );

  const clearWishlist = useCallback(() => {
    setItems({});
    if (isSyncedAuth) {
      postData("wishlist/clear", {});
    }
  }, [isSyncedAuth]);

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

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx)
    throw new Error("useWishlist must be used within a <WishlistProvider>");
  return ctx;
}
