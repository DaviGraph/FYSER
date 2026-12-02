'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  productModerationSchema,
  resolveReportSchema,
  sellerModerationSchema,
  userRoleSchema,
  userSuspensionSchema,
} from './validation';

async function requireAdminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Authentication required.' as const };
  }

  const { data: isAdmin, error } = await supabase.rpc('is_admin');
  if (error || !isAdmin) {
    return { error: 'Admin access required.' as const };
  }

  return { supabase, user };
}

export async function resolveReportAction(input: {
  reportId: string;
  status: 'reviewing' | 'resolved' | 'dismissed';
  notes?: string;
}): Promise<{ ok?: boolean; error?: string }> {
  const parsed = resolveReportSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid report input.' };
  }

  const auth = await requireAdminClient();
  if ('error' in auth) return { error: auth.error };

  const { error } = await auth.supabase.rpc('admin_resolve_report', {
    p_report_id: parsed.data.reportId,
    p_status: parsed.data.status,
    p_notes: parsed.data.notes ? parsed.data.notes : undefined,
  } as never);

  if (error) {
    return { error: error.message || 'Could not update report.' };
  }

  revalidatePath('/admin');
  return { ok: true };
}

export async function setSellerModerationAction(input: {
  sellerId: string;
  status?: 'active' | 'suspended';
  verificationStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
  isFeatured?: boolean;
  rejectionReason?: string;
}): Promise<{ ok?: boolean; error?: string }> {
  const parsed = sellerModerationSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid seller input.' };
  }

  const auth = await requireAdminClient();
  if ('error' in auth) return { error: auth.error };

  const { error } = await auth.supabase.rpc('admin_set_seller_moderation', {
    p_seller_id: parsed.data.sellerId,
    p_status: parsed.data.status,
    p_verification_status: parsed.data.verificationStatus,
    p_is_featured: parsed.data.isFeatured,
    p_rejection_reason: parsed.data.rejectionReason
      ? parsed.data.rejectionReason
      : undefined,
  } as never);

  if (error) {
    return { error: error.message || 'Could not update seller moderation.' };
  }

  revalidatePath('/admin');
  revalidatePath('/shop');
  revalidatePath('/');
  return { ok: true };
}

export async function setProductModerationAction(input: {
  productId: string;
  status?: 'active' | 'draft' | 'archived' | 'removed';
  isFeatured?: boolean;
  reason?: string;
}): Promise<{ ok?: boolean; error?: string }> {
  const parsed = productModerationSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid product input.' };
  }

  const auth = await requireAdminClient();
  if ('error' in auth) return { error: auth.error };

  const { error } = await auth.supabase.rpc('admin_set_product_moderation', {
    p_product_id: parsed.data.productId,
    p_status: parsed.data.status,
    p_is_featured: parsed.data.isFeatured,
    p_reason: parsed.data.reason ? parsed.data.reason : undefined,
  } as never);

  if (error) {
    return { error: error.message || 'Could not update product moderation.' };
  }

  revalidatePath('/admin');
  revalidatePath('/shop');
  revalidatePath('/');
  revalidatePath(`/product/${parsed.data.productId}`);
  return { ok: true };
}

export async function setUserSuspensionAction(input: {
  userId: string;
  suspend: boolean;
  reason?: string;
}): Promise<{ ok?: boolean; error?: string }> {
  const parsed = userSuspensionSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid suspension input.' };
  }

  const auth = await requireAdminClient();
  if ('error' in auth) return { error: auth.error };

  const { error } = await auth.supabase.rpc('admin_set_user_suspension', {
    p_user_id: parsed.data.userId,
    p_suspend: parsed.data.suspend,
    p_reason: parsed.data.reason ? parsed.data.reason : undefined,
  } as never);

  if (error) {
    return { error: error.message || 'Could not update user suspension.' };
  }

  revalidatePath('/admin');
  return { ok: true };
}

export async function setUserRoleAction(input: {
  userId: string;
  role: 'admin' | 'moderator' | 'seller' | 'buyer';
  grant: boolean;
}): Promise<{ ok?: boolean; error?: string }> {
  const parsed = userRoleSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid role input.' };
  }

  const auth = await requireAdminClient();
  if ('error' in auth) return { error: auth.error };

  const { error } = await auth.supabase.rpc('admin_set_user_role', {
    p_user_id: parsed.data.userId,
    p_role: parsed.data.role,
    p_grant: parsed.data.grant,
  } as never);

  if (error) {
    return { error: error.message || 'Could not update user role.' };
  }

  revalidatePath('/admin');
  return { ok: true };
}

export async function setAdminOrderStatusAction(input: {
  orderId: string;
  status: string;
  note?: string;
}): Promise<{ ok?: boolean; error?: string }> {
  const auth = await requireAdminClient();
  if ('error' in auth) return { error: auth.error };

  const { error } = await auth.supabase.rpc('admin_set_order_status', {
    p_order_id: input.orderId,
    p_status: input.status,
    p_note: input.note ? input.note : undefined,
  });

  if (error) {
    return { error: error.message || 'Could not update order status.' };
  }

  revalidatePath('/admin');
  return { ok: true };
}

export async function reviewAdvertRequestAction(input: {
  id: string;
  decision: 'approved' | 'rejected';
  note?: string;
}): Promise<{ ok?: boolean; error?: string }> {
  const auth = await requireAdminClient();
  if ('error' in auth) return { error: auth.error };

  const { error } = await auth.supabase.rpc('admin_review_advert_request', {
    p_id: input.id,
    p_decision: input.decision,
    p_note: input.note ? input.note : undefined,
  });

  if (error) {
    return { error: error.message || 'Could not review advert request.' };
  }

  revalidatePath('/admin');
  revalidatePath('/sell/ads');
  return { ok: true };
}
