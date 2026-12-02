'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  type CartItem,
  clearCartStorage,
  readCartFromStorage,
  writeCartToStorage,
} from '@/lib/cart/storage';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  isHydrated: boolean;
  addItem: (productId: string, quantity?: number) => { ok: boolean; error?: string };
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setItems(readCartFromStorage());
    setIsHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'fyser_guest_cart_v1') {
        setItems(readCartFromStorage());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addItem = useCallback(
    (productId: string, quantity = 1): { ok: boolean; error?: string } => {
      const qty = Math.max(1, Math.min(99, Math.floor(quantity)));
      let result: { ok: boolean; error?: string } = { ok: true };

      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (!existing && prev.length >= 20) {
          result = {
            ok: false,
            error: 'Your cart can hold up to 20 different items.',
          };
          return prev;
        }
        const next = existing
          ? prev.map((i) =>
              i.productId === productId
                ? { ...i, quantity: Math.min(99, i.quantity + qty) }
                : i,
            )
          : [...prev, { productId, quantity: qty }];
        return writeCartToStorage(next);
      });

      return result;
    },
    [],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const qty = Math.floor(quantity);
    setItems((prev) => {
      const next =
        qty <= 0
          ? prev.filter((i) => i.productId !== productId)
          : prev.map((i) =>
              i.productId === productId
                ? { ...i, quantity: Math.min(99, qty) }
                : i,
            );
      return writeCartToStorage(next);
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => writeCartToStorage(prev.filter((i) => i.productId !== productId)));
  }, []);

  const clearCart = useCallback(() => {
    clearCartStorage();
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      isHydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalCount, isHydrated, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
