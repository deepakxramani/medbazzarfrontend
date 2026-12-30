import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, STORAGE_KEYS } from '@/lib/constants';
import { getEffectivePrice, safeJsonParse } from '@/lib/utils';
import type { CartItem, ProductDetail } from '@/types';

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
  const current = safeJsonParse<Record<string, CartItem>>(STORAGE_KEYS.CART, {});
  if (Object.keys(current).length > 0) return current;

  // One-time migration from legacy cart using `qty` as cart quantity
  const legacy = safeJsonParse<Record<string, ProductDetail & { qty?: number }>>(
    STORAGE_KEYS.LEGACY_CART,
    {},
  );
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
      localStorage.removeItem(STORAGE_KEYS.LEGACY_CART);
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const setItemQty = useCallback((product: ProductDetail, qty: number) => {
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
  }, []);

  const addToCart = useCallback((product: ProductDetail, qty = 1) => {
    const key = String(product.productdetailid);
    setItems((prev) => {
      const existing = prev[key]?.cartQty ?? 0;
      const nextQty = Math.max(1, Math.min(99, existing + qty));
      return {
        ...prev,
        [key]: { ...product, cartQty: nextQty },
      };
    });
  }, []);

  const removeFromCart = useCallback((productdetailid: number | string) => {
    const key = String(productdetailid);
    setItems((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems({});
  }, []);

  const getItemQty = useCallback(
    (productdetailid: number | string) => items[String(productdetailid)]?.cartQty ?? 0,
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
    const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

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
  if (!ctx) throw new Error('useCart must be used within a <CartProvider>');
  return ctx;
}
