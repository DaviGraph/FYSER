'use server';

import { revalidatePath } from 'next/cache';
import {
  advertRequestSchema,
  type AdvertRequestInput,
} from '@/lib/orders/validation';
import { createClient } from '@/lib/supabase/server';

export async function submitAdvertRequestAction(
  input: AdvertRequestInput,
): Promise<{ ok?: boolean; error?: string }> {
  const parsed = advertRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? 'Please check your advert request.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Please sign in first.' };

  const v = parsed.data;
  const { error } = await supabase.rpc('submit_advert_request', {
    p_title: v.title,
    p_message: v.message ? v.message : undefined,
    p_product_id: v.productId ? v.productId : undefined,
    p_start: v.startDate ? v.startDate : undefined,
    p_end: v.endDate ? v.endDate : undefined,
  });

  if (error) {
    return { error: error.message || 'Could not submit advert request.' };
  }

  revalidatePath('/sell/ads');
  revalidatePath('/admin');
  return { ok: true };
}
