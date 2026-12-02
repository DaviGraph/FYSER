'use client';

import { MessageSquare, ShoppingBag, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useCart } from '@/components/cart/CartProvider';
import { createClient } from '@/lib/supabase/client';

export function ProductPurchaseActions({
  productId,
  stockQuantity,
  isOwnProduct,
}: {
  productId: string;
  stockQuantity: number;
  isOwnProduct: boolean;
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMessaging, startMessaging] = useTransition();

  const outOfStock = stockQuantity <= 0;

  function handleAddToCart() {
    setError(null);
    setFeedback(null);
    if (isOwnProduct) {
      setError('You cannot buy your own listing.');
      return;
    }
    const res = addItem(productId, 1);
    if (!res.ok) {
      setError(res.error ?? 'Could not add item to cart.');
      return;
    }
    setFeedback('Added to cart.');
  }

  function handleBuyNow() {
    setError(null);
    if (isOwnProduct) {
      setError('You cannot buy your own listing.');
      return;
    }
    const res = addItem(productId, 1);
    if (!res.ok) {
      setError(res.error ?? 'Could not add item to cart.');
      return;
    }
    router.push('/checkout');
  }

  function handleMessageSeller() {
    setError(null);
    setFeedback(null);
    startMessaging(async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push(`/login?next=/product/${productId}`);
        return;
      }
      const { data, error: rpcError } = await supabase.rpc(
        'start_conversation',
        { p_product_id: productId },
      );
      if (rpcError || !data) {
        setError(rpcError?.message ?? 'Could not start conversation.');
        return;
      }
      router.push(`/messages/${data}`);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={outOfStock || isOwnProduct}
          onClick={handleBuyNow}
          className="btn-pill btn-primary flex-1 min-w-[140px] text-sm disabled:opacity-50"
        >
          <Zap className="h-4 w-4 mr-1.5" />
          {outOfStock ? 'Out of stock' : 'Buy now'}
        </button>

        <button
          type="button"
          disabled={outOfStock || isOwnProduct}
          onClick={handleAddToCart}
          className="btn-pill btn-secondary flex-1 min-w-[140px] text-sm disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4 mr-1.5" />
          Add to cart
        </button>

        <button
          type="button"
          disabled={isMessaging || isOwnProduct}
          onClick={handleMessageSeller}
          className="btn-pill btn-secondary flex-1 min-w-[140px] text-sm disabled:opacity-50"
        >
          <MessageSquare className="h-4 w-4 mr-1.5" />
          {isMessaging ? 'Opening...' : 'Message seller'}
        </button>
      </div>

      {feedback && (
        <p className="text-xs font-medium text-accent">{feedback}</p>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
