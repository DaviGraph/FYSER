'use server';

import { revalidatePath } from 'next/cache';
import { isValidUuid } from '@/lib/api/marketplace';
import { nairaToKobo } from '@/lib/money';
import { createClient } from '@/lib/supabase/server';
import {
  pickAllowedColumns,
  PRODUCT_IMAGE_INSERT_COLUMNS,
  PRODUCT_INSERT_COLUMNS,
  PRODUCT_UPDATE_COLUMNS,
} from '@/lib/supabase/allowlist';
import { PRODUCT_IMAGES_BUCKET } from '@/lib/supabase/storage';
import {
  mapArchiveProductError,
  mapBecomeSellerError,
  mapPublishProductError,
} from './errors';
import {
  productFormSchema,
  sellerOnboardingSchema,
  type ProductFormInput,
  type SellerOnboardingInput,
} from './validation';

export async function becomeSellerAction(
  input: SellerOnboardingInput,
): Promise<{ storeSlug?: string; error?: string }> {
  const parsed = sellerOnboardingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your store details.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to open a seller store.' };
  }

  const v = parsed.data;
  const { data, error } = await supabase.rpc('become_seller', {
    p_seller_type: v.sellerType,
    p_store_name: v.storeName,
    p_store_slug: v.storeSlug,
    p_city: v.city,
    p_state: v.state,
    p_bio: v.bio ? v.bio : undefined,
    p_registered_name:
      v.sellerType === 'business' && v.registeredName ? v.registeredName : undefined,
    p_rc_number:
      v.sellerType === 'business' && v.rcNumber ? v.rcNumber : undefined,
  } as never);

  if (error) {
    return { error: mapBecomeSellerError(error) };
  }

  const sellerRow = data as { store_slug?: string } | null;
  revalidatePath('/sell');
  revalidatePath('/sell/onboarding');
  return { storeSlug: sellerRow?.store_slug ?? v.storeSlug };
}

export async function createDraftProductAction(
  input: ProductFormInput,
): Promise<{ productId?: string; error?: string }> {
  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your product details.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to list a product.' };
  }

  const { data: seller } = await supabase
    .from('seller_profiles')
    .select('id, status')
    .eq('id', user.id)
    .maybeSingle();

  if (!seller) {
    return { error: 'Complete seller onboarding before listing a product.' };
  }

  const v = parsed.data;
  const priceKobo = nairaToKobo(v.priceNaira);

  const insertPayload = pickAllowedColumns(
    {
      seller_id: user.id,
      category_id: v.categoryId,
      title: v.title,
      description: v.description,
      condition: v.condition,
      price_kobo: priceKobo,
      stock_quantity: v.stockQuantity,
      location_city: v.locationCity,
      location_state: v.locationState,
    },
    PRODUCT_INSERT_COLUMNS,
  );

  const { data, error } = await supabase
    .from('products')
    .insert(insertPayload as never)
    .select('id')
    .single();

  const created = data as { id: string } | null;
  if (error || !created) {
    return { error: error?.message ?? 'Could not create draft listing.' };
  }

  revalidatePath('/sell');
  return { productId: created.id };
}

export async function updateProductAction(
  productId: string,
  input: ProductFormInput,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(productId)) {
    return { error: 'Invalid listing ID.' };
  }

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your product details.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to update this listing.' };
  }

  const v = parsed.data;
  const priceKobo = nairaToKobo(v.priceNaira);

  const updatePayload = pickAllowedColumns(
    {
      category_id: v.categoryId,
      title: v.title,
      description: v.description,
      condition: v.condition,
      price_kobo: priceKobo,
      stock_quantity: v.stockQuantity,
      location_city: v.locationCity,
      location_state: v.locationState,
    },
    PRODUCT_UPDATE_COLUMNS,
  );

  const { data, error } = await supabase
    .from('products')
    .update(updatePayload as never)
    .eq('id', productId)
    .eq('seller_id', user.id)
    .select('id')
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: 'Listing not found or you do not have permission to edit it.' };
  }

  revalidatePath('/sell');
  revalidatePath(`/sell/${productId}/edit`);
  revalidatePath(`/product/${productId}`);
  return { ok: true };
}

export async function attachProductImagesAction(
  productId: string,
  images: Array<{ storagePath: string; sortOrder: number; altText?: string | null }>,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(productId)) {
    return { error: 'Invalid listing ID.' };
  }

  if (images.length === 0) {
    return { ok: true };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to upload product photos.' };
  }

  const expectedPrefix = `${user.id}/${productId}/`;
  for (const img of images) {
    if (!img.storagePath.startsWith(expectedPrefix)) {
      return { error: 'Invalid image storage path.' };
    }
  }

  const imagePayloads = images.map((img) =>
    pickAllowedColumns(
      {
        product_id: productId,
        storage_path: img.storagePath,
        sort_order: img.sortOrder,
        alt_text: img.altText,
      },
      PRODUCT_IMAGE_INSERT_COLUMNS,
    ),
  );

  const { error } = await supabase
    .from('product_images')
    .insert(imagePayloads as never);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/sell');
  revalidatePath(`/sell/${productId}/edit`);
  return { ok: true };
}

export async function deleteProductImageAction(
  productId: string,
  imageId: string,
  storagePath: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(productId) || !isValidUuid(imageId)) {
    return { error: 'Invalid image or listing ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to remove photos.' };
  }

  const { data: product } = await supabase
    .from('products')
    .select('id')
    .eq('id', productId)
    .eq('seller_id', user.id)
    .maybeSingle();

  if (!product) {
    return { error: 'You do not have permission to modify this listing.' };
  }

  const { error } = await supabase
    .from('product_images')
    .delete()
    .eq('id', imageId)
    .eq('product_id', productId);

  if (error) {
    return { error: error.message };
  }

  if (storagePath.startsWith(`${user.id}/${productId}/`)) {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([storagePath]);
  }

  revalidatePath('/sell');
  revalidatePath(`/sell/${productId}/edit`);
  revalidatePath(`/product/${productId}`);
  return { ok: true };
}

export async function publishProductAction(
  productId: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(productId)) {
    return { error: 'Invalid listing ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to publish listings.' };
  }

  const { error } = await supabase.rpc('publish_product', {
    p_product_id: productId,
  } as never);

  if (error) {
    return { error: mapPublishProductError(error) };
  }

  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath('/sell');
  revalidatePath(`/sell/${productId}/edit`);
  revalidatePath(`/product/${productId}`);
  return { ok: true };
}

export async function archiveProductAction(
  productId: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(productId)) {
    return { error: 'Invalid listing ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to archive listings.' };
  }

  const { error } = await supabase.rpc('archive_product', {
    p_product_id: productId,
  } as never);

  if (error) {
    return { error: mapArchiveProductError(error) };
  }

  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath('/sell');
  revalidatePath(`/sell/${productId}/edit`);
  revalidatePath(`/product/${productId}`);
  return { ok: true };
}
