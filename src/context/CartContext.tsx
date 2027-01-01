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
import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  STORAGE_KEYS,
} from "@/lib/constants";
import { getEffectivePrice, safeJsonParse } from "@/lib/utils";
import type { CartItem, ProductDetail } from "@/types";
import { useAuth } from "./AuthContext";
import { getData, postData } from "@/services/api";

interface CartContextValue {
  items: Record<string, CartItem>;
  itemList: CartItem[];
  itemCount: number;
  totalUnits: number;
  mrpTotal: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  netTotal: number;
  amountForFreeDelivery: number;
  getItemQty: (productdetailid: number | string) => number;
  addToCart: (product: ProductDetail, qty?: number) => void;
  setItemQty: (product: ProductDetail, qty: number) => void;
  removeFromCart: (productdetailid: number | string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): Record<string, CartItem> {
  // If user already has a valid token, wait for DB sync instead of showing stale localStorage
  try {
    if (localStorage.getItem(STORAGE_KEYS.TOKEN)) return {};
  } catch {
    // Ignore storage errors
  }

  const current = safeJsonParse<Record<string, CartItem>>(
    STORAGE_KEYS.CART,
    {},
  );
  if (Object.keys(current).length > 0) return current;

  // One-time migration from legacy cart using `qty` as cart quantity
  const legacy = safeJsonParse<
    Record<string, ProductDetail & { qty?: number }>
  >(STORAGE_KEYS.LEGACY_CART, {});
  const migrated: Record<string, CartItem> = {};
  for (const [key, item] of Object.entries(legacy)) {
    if (item && item.productdetailid !== undefined) {
      const q = Number(item.qty) || 1;
      if (q > 0) {
        migrated[key] = { ...item, cartQty: q };
      }
    }
  }
  return migrated;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<string, CartItem>>(loadInitialCart);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const { isUserAuthenticated, token } = useAuth();
  const isSyncedAuth = isUserAuthenticated && Boolean(token);
  const wasAuthedRef = useRef(isSyncedAuth);

  // Persist to localStorage ONLY for guest users
  useEffect(() => {
    if (isSyncedAuth) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
      localStorage.removeItem(STORAGE_KEYS.LEGACY_CART);
    } catch {
      // Ignore storage errors
    }
  }, [items, isSyncedAuth]);

  // Sync with DB on login (merge guest items if any) and clear UI on logout
  useEffect(() => {
    if (isSyncedAuth) {
      let active = true;
      const guestItems = Object.values(
        safeJsonParse<Record<string, CartItem>>(STORAGE_KEYS.CART, {}),
      )
        .filter((i) => i && i.productdetailid !== undefined && i.cartQty > 0)
        .map((i) => ({ productdetailid: i.productdetailid, qty: i.cartQty }));

      const sync = async () => {
        const res =
          guestItems.length > 0
            ? await postData<CartItem[]>("cart/merge", { items: guestItems })
            : await getData<CartItem[]>("cart");

        if (!active) return;
        if (res.ok && res.status && Array.isArray(res.data)) {
          const mapped: Record<string, CartItem> = {};
          for (const row of res.data) {
            mapped[String(row.productdetailid)] = {
              ...row,
              cartQty: Number(row.cartQty) || 1,
            };
          }
          setItems(mapped);
          try {
            localStorage.removeItem(STORAGE_KEYS.CART);
            localStorage.removeItem(STORAGE_KEYS.LEGACY_CART);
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
      // User just logged out -> clear UI cart (their cart stays safely in TiDB)
      setItems({});
      wasAuthedRef.current = false;
    }
  }, [isSyncedAuth, token]);

  const setItemQty = useCallback(
    (product: ProductDetail, qty: number) => {
      const key = String(product.productdetailid);
      const safeQty = Math.max(0, Math.min(99, Math.floor(qty)));

      setItems((prev) => {
        if (safeQty <= 0) {
          if (!(key in prev)) return prev;
          const next = { ...prev };
          delete next[key];
          return next;
        }
        return {
          ...prev,
          [key]: { ...product, cartQty: safeQty },
        };
      });

      if (isSyncedAuth) {
        postData("cart/set", {
          productdetailid: product.productdetailid,
          qty: safeQty,
        });
      }
    },
    [isSyncedAuth],
  );

  const addToCart = useCallback(
    (product: ProductDetail, qty = 1) => {
      const key = String(product.productdetailid);
      const existing = itemsRef.current[key]?.cartQty ?? 0;
      const nextQty = Math.max(1, Math.min(99, existing + qty));
      setItemQty(product, nextQty);
    },
    [setItemQty],
  );

  const removeFromCart = useCallback(
    (productdetailid: number | string) => {
      const key = String(productdetailid);
      setItems((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });

      if (isSyncedAuth) {
        postData("cart/set", { productdetailid, qty: 0 });
      }
    },
    [isSyncedAuth],
  );

  const clearCart = useCallback(() => {
    setItems({});
    if (isSyncedAuth) {
      postData("cart/clear", {});
    }
  }, [isSyncedAuth]);

  const getItemQty = useCallback(
    (productdetailid: number | string) =>
      items[String(productdetailid)]?.cartQty ?? 0,
    [items],
  );

  const value = useMemo<CartContextValue>(() => {
    const itemList = Object.values(items);
    const itemCount = itemList.length;
    const totalUnits = itemList.reduce((acc, item) => acc + item.cartQty, 0);
    const mrpTotal = itemList.reduce(
      (acc, item) => acc + (Number(item.price) || 0) * item.cartQty,
      0,
    );
    const subtotal = itemList.reduce(
      (acc, item) => acc + getEffectivePrice(item) * item.cartQty,
      0,
    );
    const discount = Math.max(0, mrpTotal - subtotal);
    const deliveryFee =
      subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const netTotal = subtotal + deliveryFee;
    const amountForFreeDelivery = Math.max(
      0,
      FREE_DELIVERY_THRESHOLD - subtotal,
    );

    return {
      items,
      itemList,
      itemCount,
      totalUnits,
      mrpTotal,
      subtotal,
      discount,
      deliveryFee,
      netTotal,
      amountForFreeDelivery,
      getItemQty,
      addToCart,
      setItemQty,
      removeFromCart,
      clearCart,
    };
  }, [items, getItemQty, addToCart, setItemQty, removeFromCart, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a <CartProvider>");
  return ctx;
}
