export const PRODUCT_IMAGES_BUCKET = 'product-images';
export const SELLER_DOCS_BUCKET = 'seller-docs';

interface StorageLikeClient {
  storage: {
    from: (bucket: string) => {
      getPublicUrl: (path: string) => { data: { publicUrl: string } };
    };
  };
}

/**
 * Resolves a storage path in the public `product-images` bucket to its public URL.
 * If the path is already an absolute HTTP(S) URL, returns it unchanged.
 */
export function getProductImagePublicUrl(
  supabase: StorageLikeClient,
  storagePath: string,
): string {
  if (/^https?:\/\//i.test(storagePath)) {
    return storagePath;
  }
  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(storagePath);
  return data.publicUrl;
}
