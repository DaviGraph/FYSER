'use server';

import { revalidatePath } from 'next/cache';
import { isValidUuid } from '@/lib/api/marketplace';
import {
  createReviewSchema,
  sellerOrderStatusSchema,
  type CreateReviewInput,
  type SellerOrderStatusInput,
} from '@/lib/orders/validation';
import { createClient } from '@/lib/supabase/server';

export async function buyerCancelOrderAction(
  orderId: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(orderId)) {
    return { error: 'Invalid order ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Please sign in first.' };

  const { error } = await supabase.rpc('buyer_cancel_order', {
    p_order_id: orderId,
  });

  if (error) {
    return { error: error.message || 'Could not cancel order.' };
  }

  revalidatePath('/orders');
  revalidatePath(`/orders/${orderId}`);
  return { ok: true };
}

export async function buyerConfirmDeliveryAction(
  orderId: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(orderId)) {
    return { error: 'Invalid order ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Please sign in first.' };

  const { error } = await supabase.rpc('buyer_confirm_delivery', {
    p_order_id: orderId,
  });

  if (error) {
    return { error: error.message || 'Could not confirm delivery.' };
  }

  revalidatePath('/orders');
  revalidatePath(`/orders/${orderId}`);
  revalidatePath('/sell/orders');
  revalidatePath(`/sell/orders/${orderId}`);
  return { ok: true };
}

export async function createReviewAction(
  input: CreateReviewInput,
): Promise<{ ok?: boolean; error?: string }> {
  const parsed = createReviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your review.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Please sign in to leave a review.' };

  const { error } = await supabase.rpc('create_review', {
    p_order_item_id: parsed.data.orderItemId,
    p_rating: parsed.data.rating,
    p_comment: parsed.data.comment ? parsed.data.comment : undefined,
  });

  if (error) {
    return { error: error.message || 'Could not submit review.' };
  }

  revalidatePath('/orders');
  return { ok: true };
}

export async function sellerUpdateOrderStatusAction(
  input: SellerOrderStatusInput,
): Promise<{ ok?: boolean; error?: string }> {
  const parsed = sellerOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Invalid status update.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Please sign in first.' };

  const { error } = await supabase.rpc('seller_update_order_status', {
    p_order_id: parsed.data.orderId,
    p_status: parsed.data.status,
    p_courier: parsed.data.courier ? parsed.data.courier : undefined,
    p_tracking: parsed.data.tracking ? parsed.data.tracking : undefined,
  });

  if (error) {
    return { error: error.message || 'Could not update order status.' };
  }

  revalidatePath('/sell/orders');
  revalidatePath(`/sell/orders/${parsed.data.orderId}`);
  revalidatePath('/orders');
  revalidatePath(`/orders/${parsed.data.orderId}`);
  return { ok: true };
}
