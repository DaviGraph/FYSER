'use server';

import { revalidatePath } from 'next/cache';
import { isValidUuid } from '@/lib/api/marketplace';
import { createClient } from '@/lib/supabase/server';

export async function toggleWishlistAction(
  productId: string,
  shouldSave: boolean,
): Promise<{ saved?: boolean; requiresAuth?: boolean; error?: string }> {
  if (!isValidUuid(productId)) {
    return { error: 'Invalid product ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { requiresAuth: true, error: 'Sign in to save items to your wishlist.' };
  }

  if (shouldSave) {
    const { error } = await supabase
      .from('wishlist_items')
      .upsert(
        { user_id: user.id, product_id: productId } as never,
        { onConflict: 'user_id,product_id', ignoreDuplicates: true },
      );

    if (error) {
      return { error: 'Could not save this item to your wishlist.' };
    }
  } else {
    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', productId);

    if (error) {
      return { error: 'Could not remove this item from your wishlist.' };
    }
  }

  revalidatePath('/account/wishlist');
  revalidatePath(`/product/${productId}`);
  return { saved: shouldSave };
}
