/**
 * Explicit column allow-lists for client/server-action Supabase writes.
 *
 * Every table write builds its payload through `pickAllowedColumns` so that
 * form data or extra properties can never leak restricted columns (such as
 * `status`, `is_featured`, `published_at`, `removal_reason`, `created_at`,
 * `updated_at`, etc.) into an INSERT or UPDATE statement.
 */

export const PRODUCT_INSERT_COLUMNS = [
  'seller_id',
  'category_id',
  'title',
  'description',
  'condition',
  'price_kobo',
  'stock_quantity',
  'location_city',
  'location_state',
] as const;

export const PRODUCT_UPDATE_COLUMNS = [
  'category_id',
  'title',
  'description',
  'condition',
  'price_kobo',
  'stock_quantity',
  'location_city',
  'location_state',
] as const;

export const PRODUCT_IMAGE_INSERT_COLUMNS = [
  'product_id',
  'storage_path',
  'sort_order',
  'alt_text',
] as const;

export const PROFILE_UPDATE_COLUMNS = [
  'full_name',
  'phone',
  'city',
  'state',
] as const;

export const REPORT_INSERT_COLUMNS = [
  'reporter_id',
  'target_type',
  'target_id',
  'reason',
  'details',
] as const;

export const ADDRESS_INSERT_COLUMNS = [
  'user_id',
  'label',
  'recipient_name',
  'phone',
  'state',
  'city',
  'address_line',
  'landmark',
  'is_default',
] as const;

export const ADDRESS_UPDATE_COLUMNS = [
  'label',
  'recipient_name',
  'phone',
  'state',
  'city',
  'address_line',
  'landmark',
  'is_default',
] as const;

export function pickAllowedColumns<
  T extends Record<string, unknown>,
  K extends string,
>(source: T, allowList: readonly K[]): Partial<Record<K, unknown>> {
  const payload: Partial<Record<K, unknown>> = {};
  for (const key of allowList) {
    if (
      Object.prototype.hasOwnProperty.call(source, key) &&
      source[key] !== undefined
    ) {
      payload[key] = source[key];
    }
  }
  return payload;
}
