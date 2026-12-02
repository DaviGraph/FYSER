import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import {
  ProductForm,
  type ExistingProductImage,
} from '@/components/sell/ProductForm';
import { isValidUuid, listActiveCategories } from '@/lib/api/marketplace';
import { createClient } from '@/lib/supabase/server';
import { getProductImagePublicUrl } from '@/lib/supabase/storage';
import { getCurrentUser } from '@/lib/supabase/user';
import type { Product } from '@/types/database.types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Edit listing — FYSER',
  description: 'Update your product listing details and photos.',
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    notFound();
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=/sell/${id}/edit`);
  }

  const supabase = await createClient();
  const [{ data: sellerProfile }, { data: product }, { data: images }, categories] =
    await Promise.all([
      supabase
        .from('seller_profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .eq('seller_id', user.id)
        .maybeSingle(),
      supabase
        .from('product_images')
        .select('id, storage_path, sort_order')
        .eq('product_id', id)
        .order('sort_order', { ascending: true }),
      listActiveCategories(),
    ]);

  if (!sellerProfile) {
    redirect('/sell/onboarding');
  }

  const typedProduct = product as Product | null;
  if (!typedProduct) {
    notFound();
  }

  const typedImages = (images ?? []) as Array<{
    id: string;
    storage_path: string;
    sort_order: number;
  }>;

  const existingImages: ExistingProductImage[] = typedImages.map((img) => ({
    id: img.id,
    storage_path: img.storage_path,
    sort_order: img.sort_order,
    publicUrl: getProductImagePublicUrl(supabase, img.storage_path),
  }));

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-tint-warm px-3 py-1 text-xs font-medium text-ink capitalize">
          Status: {typedProduct.status}
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold text-ink">
          Edit listing
        </h1>
        <p className="mt-1 text-sm text-fyser-muted">
          Update pricing, stock, description, or product photos.
        </p>
      </div>

      <ProductForm
        mode="edit"
        userId={user.id}
        categories={categories}
        initialProduct={typedProduct}
        initialImages={existingImages}
      />
    </main>
  );
}
