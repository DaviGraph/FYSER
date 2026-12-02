import { nairaToKobo } from '@/lib/money';
import { createClient } from '@/lib/supabase/server';
import { getProductImagePublicUrl } from '@/lib/supabase/storage';
import type {
  Category,
  PublicProduct,
  PublicSeller,
  SearchProductsResponse,
} from '@/types/database.types';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ProductCondition = 'new' | 'like_new' | 'good' | 'fair';
export type ProductSort = 'recent' | 'price_asc' | 'price_desc' | 'featured';
export type SellerTypeFilter = 'individual' | 'business';

export interface ProductCardItem {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category_id: string | null;
  category_slug: string | null;
  category_name: string | null;
  condition: string;
  price_kobo: number;
  stock_quantity: number;
  location_city: string;
  location_state: string;
  is_featured: boolean;
  published_at: string | null;
  created_at: string | null;
  imageUrls: string[];
  store_name: string;
  store_slug: string;
  seller_type: string;
  verification_status: string;
  seller_city: string;
  seller_state: string;
  logo_path: string | null;
}

export interface SearchProductsParams {
  query?: string;
  categorySlug?: string;
  conditions?: ProductCondition[];
  minPriceNaira?: string;
  maxPriceNaira?: string;
  state?: string;
  sellerType?: SellerTypeFilter;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
}

export const CONDITION_LABELS: Record<string, string> = {
  new: 'New',
  like_new: 'Like new',
  good: 'Good',
  fair: 'Fair',
};

export function formatConditionLabel(condition: string | null | undefined): string {
  if (!condition) return 'Used';
  return CONDITION_LABELS[condition] ?? condition;
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

function mapProductToCard(
  row: Omit<PublicProduct, 'search_vector'>,
  resolveUrl: (path: string) => string,
): ProductCardItem {
  const paths = row.image_paths ?? [];
  return {
    id: row.id ?? '',
    seller_id: row.seller_id ?? '',
    title: row.title ?? 'Untitled item',
    description: row.description ?? '',
    category_id: row.category_id,
    category_slug: row.category_slug,
    category_name: row.category_name,
    condition: row.condition ?? 'good',
    price_kobo: row.price_kobo ?? 0,
    stock_quantity: row.stock_quantity ?? 0,
    location_city: row.location_city ?? '',
    location_state: row.location_state ?? '',
    is_featured: Boolean(row.is_featured),
    published_at: row.published_at,
    created_at: row.created_at,
    imageUrls: paths.map(resolveUrl),
    store_name: row.store_name ?? 'FYSER Seller',
    store_slug: row.store_slug ?? '',
    seller_type: row.seller_type ?? 'individual',
    verification_status: row.verification_status ?? 'unverified',
    seller_city: row.seller_city ?? '',
    seller_state: row.seller_state ?? '',
    logo_path: row.logo_path,
  };
}

export async function listActiveCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(`Failed to load categories: ${error.message}`);
  }

  return (data ?? []) as Category[];
}

export async function searchMarketplaceProducts(
  params: SearchProductsParams = {},
): Promise<{
  items: ProductCardItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const supabase = await createClient();
  const pageSize = Math.min(Math.max(params.pageSize ?? 12, 1), 48);
  const page = Math.max(params.page ?? 1, 1);
  const offset = (page - 1) * pageSize;

  const minKobo =
    params.minPriceNaira && params.minPriceNaira.trim() !== ''
      ? nairaToKobo(params.minPriceNaira)
      : undefined;
  const maxKobo =
    params.maxPriceNaira && params.maxPriceNaira.trim() !== ''
      ? nairaToKobo(params.maxPriceNaira)
      : undefined;

  const { data, error } = await supabase.rpc('search_products', {
    p_query: params.query?.trim() || undefined,
    p_category_slug: params.categorySlug || undefined,
    p_condition:
      params.conditions && params.conditions.length > 0
        ? params.conditions
        : undefined,
    p_min_price_kobo: minKobo,
    p_max_price_kobo: maxKobo,
    p_state: params.state?.trim() || undefined,
    p_seller_type: params.sellerType || undefined,
    p_sort: params.sort ?? 'recent',
    p_limit: pageSize,
    p_offset: offset,
  } as never);

  if (error) {
    throw new Error(`Failed to search products: ${error.message}`);
  }

  const parsed = (data ?? { items: [], total: 0 }) as unknown as SearchProductsResponse;
  const items = (parsed.items ?? []).map((row) =>
    mapProductToCard(row, (p) => getProductImagePublicUrl(supabase, p)),
  );
  const total = Number(parsed.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return { items, total, page, pageSize, totalPages };
}

export async function getPublicProductById(
  id: string,
): Promise<ProductCardItem | null> {
  if (!isValidUuid(id)) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('public_products')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load product: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return mapProductToCard(data as unknown as PublicProduct, (p) =>
    getProductImagePublicUrl(supabase, p),
  );
}

export async function getSimilarPublicProducts(
  categoryId: string | null,
  excludeId: string,
  limit = 4,
): Promise<ProductCardItem[]> {
  if (!categoryId || !isValidUuid(categoryId)) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('public_products')
    .select('*')
    .eq('category_id', categoryId)
    .neq('id', excludeId)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  return (data as unknown as PublicProduct[]).map((row) =>
    mapProductToCard(row, (p) => getProductImagePublicUrl(supabase, p)),
  );
}

export async function getPublicSellerBySlug(
  slug: string,
): Promise<PublicSeller | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('public_sellers')
    .select('*')
    .eq('store_slug', normalized)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load store: ${error.message}`);
  }

  return (data as PublicSeller | null) ?? null;
}

export async function getPublicProductsBySellerId(
  sellerId: string,
): Promise<ProductCardItem[]> {
  if (!isValidUuid(sellerId)) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('public_products')
    .select('*')
    .eq('seller_id', sellerId)
    .order('published_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to load store listings: ${error.message}`);
  }

  return ((data ?? []) as unknown as PublicProduct[]).map((row) =>
    mapProductToCard(row, (p) => getProductImagePublicUrl(supabase, p)),
  );
}

export async function getUserWishlistIds(): Promise<Set<string>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new Set();
  }

  const { data, error } = await supabase
    .from('wishlist_items')
    .select('product_id')
    .eq('user_id', user.id);

  if (error || !data) {
    return new Set();
  }

  const typedRows = (data ?? []) as Array<{ product_id: string }>;
  return new Set(typedRows.map((row) => row.product_id));
}

export async function getUserWishlistProducts(): Promise<ProductCardItem[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data: wishlistRows, error: wishlistError } = await supabase
    .from('wishlist_items')
    .select('product_id, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (wishlistError) {
    throw new Error(`Failed to load wishlist: ${wishlistError.message}`);
  }

  const typedWishlistRows = (wishlistRows ?? []) as Array<{
    product_id: string;
    created_at: string;
  }>;
  const productIds = typedWishlistRows.map((r) => r.product_id);
  if (productIds.length === 0) {
    return [];
  }

  const { data: products, error: productsError } = await supabase
    .from('public_products')
    .select('*')
    .in('id', productIds);

  if (productsError) {
    throw new Error(`Failed to load saved products: ${productsError.message}`);
  }

  const byId = new Map<string, ProductCardItem>();
  for (const row of (products ?? []) as unknown as PublicProduct[]) {
    if (row.id) {
      byId.set(
        row.id,
        mapProductToCard(row, (p) => getProductImagePublicUrl(supabase, p)),
      );
    }
  }

  return productIds
    .map((id) => byId.get(id))
    .filter((item): item is ProductCardItem => Boolean(item));
}
