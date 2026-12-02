import { z } from 'zod';

export const CART_STORAGE_KEY = 'fyser_guest_cart_v1';

export const cartItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99),
});

export const cartItemsSchema = z.array(cartItemSchema).max(20);

export type CartItem = z.infer<typeof cartItemSchema>;

export function parseCartPayload(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsedJson: unknown = JSON.parse(raw);
    const result = cartItemsSchema.safeParse(parsedJson);
    if (!result.success) return [];
    // Deduplicate by productId while preserving order and capping at 20 items
    const merged = new Map<string, number>();
    for (const item of result.data) {
      const nextQty = Math.min(99, (merged.get(item.productId) ?? 0) + item.quantity);
      merged.set(item.productId, nextQty);
      if (merged.size >= 20) break;
    }
    return Array.from(merged.entries()).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
  } catch {
    return [];
  }
}

export function readCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  return parseCartPayload(window.localStorage.getItem(CART_STORAGE_KEY));
}

export function writeCartToStorage(items: CartItem[]): CartItem[] {
  const sanitized = cartItemsSchema.safeParse(items);
  const next = sanitized.success ? sanitized.data : [];
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function clearCartStorage(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  }
}
