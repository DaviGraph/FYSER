# FYSER API Contract (Generated from Live Supabase Schema)

This document is the authoritative contract for every **table**, **view**, **RPC**, **Edge Function**, and **storage operation** the Next.js frontend (`apps/web`) calls against the live Supabase project (`rfzzecqmfzavaydhudkx`).

TypeScript definitions: [`apps/web/src/types/database.types.ts`](../apps/web/src/types/database.types.ts)

---

## 1. Security & Data Rules

1. **Client Isolation**:
   - Frontend uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key).
   - Never expose `service_role` or secret keys in client code.
2. **View-Based Public Reads**:
   - Read public products **only** through `public_products` or `search_products`.
   - Read public storefronts **only** through `public_sellers`.
   - Read public reviews **only** through `public_reviews` and seller ratings through `seller_ratings`.
   - Never query base tables (`products`, `seller_profiles`, `seller_business_details`, `profiles`) for public browsing.
3. **Server-Authoritative Writes**:
   - The browser never sends prices, totals, statuses, roles, or fees.
   - All direct table writes must build payloads from explicit column allow-lists (never spreading form data).
4. **Images**:
   - `public_products.image_paths` returns `text[]` storage paths in the `product-images` bucket.
   - Resolve display URLs via `supabase.storage.from('product-images').getPublicUrl(path)`.
5. **Money**:
   - Stored as integer **kobo** (`price_kobo >= 0`, `subtotal_kobo`, `total_kobo`, `service_fee_kobo`, `delivery_fee_kobo`). Format on the client with `formatKoboToNaira()`.

---

## 2. Tables & Writable Column Allow-Lists (`authenticated`)

| Table | Purpose | Writable Columns (Direct Table Writes) |
| :--- | :--- | :--- |
| `profiles` | User profile & suspension state | `UPDATE`: `full_name`, `phone`, `city`, `state`, `avatar_path` |
| `user_roles` | Role grants (`admin`, etc.) | Read-only via RLS; managed by `admin_set_user_role` RPC |
| `seller_profiles` | Seller store profile | Created via `become_seller` RPC; `UPDATE`: `store_name`, `store_slug`, `city`, `state`, `bio`, `logo_path` |
| `seller_business_details` | Business KYC & docs | Created via `become_seller` RPC; `UPDATE`: `registered_name`, `rc_number`, `tin`, `business_address`, `contact_person`, `document_path` |
| `categories` | Active marketplace categories | Read-only (`SELECT`) |
| `products` | Seller listings | `INSERT`: `seller_id`, `category_id`, `title`, `description`, `condition`, `price_kobo`, `stock_quantity`, `location_city`, `location_state`<br>`UPDATE`: `category_id`, `title`, `description`, `condition`, `price_kobo`, `stock_quantity`, `location_city`, `location_state`<br>Status changes via `publish_product` / `archive_product` RPCs |
| `product_images` | Listing photos (max 8) | `INSERT`: `product_id`, `storage_path`, `sort_order`, `alt_text`<br>`UPDATE`: `sort_order`, `alt_text` |
| `wishlist_items` | Saved products | `INSERT`: `user_id`, `product_id`, `created_at` |
| `reports` | Abuse/counterfeit reports | `INSERT`: `reporter_id`, `target_type`, `target_id`, `reason`, `details` |
| `platform_settings` | Public/admin config (`service_fee_bps`, `reservation_minutes`) | Read-only (`is_public = true` or admin) |
| `audit_logs` | Immutable admin/system audit trail | Read-only (admin) |
| `conversations` | Buyer–seller chat threads | Created via `start_conversation` RPC |
| `messages` | Chat messages | Created via `send_message` RPC |
| `notifications` | In-app notifications | Marked read via `mark_notifications_read` RPC |
| `addresses` | Saved delivery addresses | `INSERT`: `id`, `user_id`, `label`, `recipient_name`, `phone`, `state`, `city`, `address_line`, `landmark`, `is_default`, `created_at`<br>`UPDATE`: `label`, `recipient_name`, `phone`, `state`, `city`, `address_line`, `landmark`, `is_default` |
| `payments` | Paystack payment records | Created via `create_checkout` RPC; verified via Edge Functions |
| `payment_events` | Paystack webhook event log | Server/webhook only |
| `orders` | Per-seller orders | Created via `create_checkout` RPC; transitions via `buyer_cancel_order`, `buyer_confirm_delivery`, `seller_update_order_status`, `admin_set_order_status` |
| `order_items` | Line items snapshot per order | Created via `create_checkout` RPC |
| `order_status_history` | Order status audit timeline | Created by order transition RPCs |
| `reviews` | Verified purchase reviews | Created via `create_review` RPC |
| `advert_requests` | Seller promotion requests | Created via `submit_advert_request` RPC; reviewed via `admin_review_advert_request` |

---

## 3. Public Views (`security_invoker = true`)

- **`public_products`**: Active products from active categories and visible sellers (`id`, `seller_id`, `title`, `description`, `category_id`, `category_slug`, `category_name`, `condition`, `price_kobo`, `stock_quantity`, `location_city`, `location_state`, `is_featured`, `published_at`, `created_at`, `search_vector`, `image_paths`, `store_name`, `store_slug`, `seller_type`, `verification_status`, `seller_city`, `seller_state`, `logo_path`).
- **`public_sellers`**: Visible storefronts (`seller_id`, `store_name`, `store_slug`, `seller_type`, `verification_status`, `is_featured`, `city`, `state`, `logo_path`, `bio`, `created_at`).
- **`public_reviews`**: Reviews for visible sellers (`id`, `product_id`, `seller_id`, `rating`, `comment`, `created_at`, `reviewer_name`).
- **`seller_ratings`**: Aggregated ratings per visible seller (`seller_id`, `avg_rating`, `review_count`).

---

## 4. RPC Functions

### Discovery
- `search_products(p_query?, p_category_slug?, p_condition?, p_min_price_kobo?, p_max_price_kobo?, p_state?, p_seller_type?, p_sort?, p_limit?, p_offset?)` → `{ items, total }`

### Seller & Listings
- `become_seller(p_store_name, p_store_slug, p_seller_type, p_city, p_state, p_bio?, p_registered_name?, p_rc_number?)` → `seller_profiles`
- `publish_product(p_product_id)` → `products`
- `archive_product(p_product_id)` → `products`
- `submit_advert_request(p_title, p_message?, p_product_id?, p_start?, p_end?)` → `advert_requests`

### Checkout & Orders
- `create_checkout(p_items, p_recipient_name, p_phone, p_state, p_city, p_address, p_landmark?)` → `{ payment_id, reference, amount_kobo, order_ids }`
  - `p_items`: `Array<{ product_id: string; quantity: number }>` (1–20 items, qty 1–99).
- `buyer_cancel_order(p_order_id)` → `orders` (only `pending_payment`)
- `buyer_confirm_delivery(p_order_id)` → `orders` (`shipped` / `delivered` → `completed`)
- `seller_update_order_status(p_order_id, p_status, p_courier?, p_tracking?)` → `orders`
  - Allowed transitions: `paid` → `processing` | `shipped` | `refund_pending`; `processing` → `shipped` | `refund_pending`; `shipped` → `delivered`. `p_courier` is required when `p_status = 'shipped'`.
- `create_review(p_order_item_id, p_rating, p_comment?)` → `reviews` (requires `order.status = 'completed'`)

### Messaging & Notifications
- `start_conversation(p_product_id)` → `uuid` (conversation id)
- `my_conversations()` → `Array<{ id, product_id, product_title, role, other_name, last_message_at, last_message, unread }>`
- `send_message(p_conversation_id, p_body)` → `messages`
- `mark_conversation_read(p_conversation_id)` → `void`
- `mark_notifications_read(p_ids?)` → `void`

### Admin RPCs (`is_admin() = true`)
- `admin_set_user_suspension(p_user_id, p_suspend, p_reason?)` → `profiles`
- `admin_set_user_role(p_user_id, p_role, p_grant?)` → `void`
- `admin_set_seller_moderation(p_seller_id, p_status?, p_verification_status?, p_is_featured?, p_rejection_reason?)` → `seller_profiles`
- `admin_set_product_moderation(p_product_id, p_status?, p_is_featured?, p_reason?)` → `products`
- `admin_resolve_report(p_report_id, p_status, p_notes?)` → `reports`
- `admin_set_order_status(p_order_id, p_status, p_note?)` → `orders`
- `admin_review_advert_request(p_id, p_decision, p_note?)` → `advert_requests`

---

## 5. Edge Functions (`supabase.functions.invoke`)

- `paystack-initialize` (`verify_jwt: true`): `{ reference }` → `{ authorization_url }`
- `paystack-verify` (`verify_jwt: true`): `{ reference }` → `{ status }`
- `paystack-webhook` (`verify_jwt: false`): Paystack server webhook (not called by frontend)

---

## 6. Storage Buckets

- **`product-images`** (`public: true`, max 5 MiB, `image/jpeg`, `image/png`, `image/webp`)
  - Path: `${userId}/${productId}/${uuid}.${ext}`
  - Public URL: `supabase.storage.from('product-images').getPublicUrl(path)`
- **`seller-docs`** (`public: false`, max 10 MiB, `image/jpeg`, `image/png`, `application/pdf`)
  - Path: `${userId}/${fileName}`
  - Signed URL: `supabase.storage.from('seller-docs').createSignedUrl(path, 300)`
