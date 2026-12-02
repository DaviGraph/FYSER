-- ====================================================================
-- pgTAP Security & RLS Test Suite
-- Proves isolation, privilege boundaries, view filtering, and storage rules.
-- Run locally with: supabase test db
-- ====================================================================

BEGIN;

SELECT plan(20);

-- --------------------------------------------------------------------
-- Setup: Create two sellers (A & B), one buyer (C), and one admin
-- --------------------------------------------------------------------
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES
    ('aaaaaaaa-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'seller-a@test.local', 'x', now(), now(), now()),
    ('bbbbbbbb-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'seller-b@test.local', 'x', now(), now(), now()),
    ('cccccccc-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'buyer-c@test.local',  'x', now(), now(), now()),
    ('dddddddd-0000-4000-8000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@test.local',    'x', now(), now(), now())
ON CONFLICT (id) DO NOTHING;

-- Profiles are created by handle_new_user(); add private phone numbers
UPDATE public.profiles SET phone = '+2348000000001' WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001';
UPDATE public.profiles SET phone = '+2348000000002' WHERE id = 'bbbbbbbb-0000-4000-8000-000000000002';

-- Grant admin role to admin user
INSERT INTO public.user_roles (user_id, role)
VALUES ('dddddddd-0000-4000-8000-000000000004', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Seed a category
INSERT INTO public.categories (id, slug, name, sort_order)
VALUES ('11111111-1111-4111-8111-000000000001', 'test-cat', 'Test Category', 1)
ON CONFLICT (slug) DO NOTHING;

-- Create seller A & B profiles and business details
INSERT INTO public.seller_profiles (id, store_name, store_slug, seller_type, city, state)
VALUES
    ('aaaaaaaa-0000-4000-8000-000000000001', 'Seller A Store', 'seller-a-store-test', 'business', 'Lagos', 'Lagos'),
    ('bbbbbbbb-0000-4000-8000-000000000002', 'Seller B Store', 'seller-b-store-test', 'individual', 'Abuja', 'FCT Abuja')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.seller_business_details (seller_id, contact_phone, documents)
VALUES
    ('aaaaaaaa-0000-4000-8000-000000000001', '+2348011111111', '[{"type":"cac","path":"aaaaaaaa-0000-4000-8000-000000000001/cac.pdf"}]'::jsonb)
ON CONFLICT (seller_id) DO NOTHING;

-- Seller A products: 1 active, 1 draft
INSERT INTO public.products (id, seller_id, category_id, title, slug, description, condition, price_kobo, location_city, location_state, status, published_at)
VALUES
    ('eeeeeeee-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', (SELECT id FROM public.categories WHERE slug = 'test-cat'), 'Seller A Active Item', 'seller-a-active', 'Active description', 'new', 500000, 'Lagos', 'Lagos', 'active', now()),
    ('eeeeeeee-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', (SELECT id FROM public.categories WHERE slug = 'test-cat'), 'Seller A Draft Item',  'seller-a-draft',  'Draft description',  'good', 250000, 'Lagos', 'Lagos', 'draft',  NULL)
ON CONFLICT (id) DO NOTHING;

-- --------------------------------------------------------------------
-- 1. Users cannot read others' private data
-- --------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-4000-8000-000000000002', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);

SELECT is(
    (SELECT count(*) FROM public.profiles WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001'),
    0::bigint,
    'User B cannot read User A private profile row'
);

SELECT is(
    (SELECT count(*) FROM public.seller_business_details WHERE seller_id = 'aaaaaaaa-0000-4000-8000-000000000001'),
    0::bigint,
    'Seller B cannot read Seller A business details or documents'
);

SELECT is(
    (SELECT count(*) FROM public.audit_logs),
    0::bigint,
    'Non-admin user cannot read audit_logs'
);

-- --------------------------------------------------------------------
-- 2. Seller B cannot edit or delete Seller A's products
-- --------------------------------------------------------------------
UPDATE public.products
SET title = 'Hacked Title'
WHERE id = 'eeeeeeee-0000-4000-8000-000000000001';

RESET ROLE;
SELECT is(
    (SELECT title FROM public.products WHERE id = 'eeeeeeee-0000-4000-8000-000000000001'),
    'Seller A Active Item',
    'Seller B cannot update Seller A product'
);

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-4000-8000-000000000002', true);
DELETE FROM public.products WHERE id = 'eeeeeeee-0000-4000-8000-000000000001';

RESET ROLE;
SELECT ok(
    EXISTS (SELECT 1 FROM public.products WHERE id = 'eeeeeeee-0000-4000-8000-000000000001'),
    'Seller B cannot delete Seller A product'
);

-- --------------------------------------------------------------------
-- 3. Nobody can set their own role, suspension, seller status,
--    verification, featured, or removed status
-- --------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000001', true);

SELECT throws_ok(
    $$ INSERT INTO public.user_roles (user_id, role) VALUES ('aaaaaaaa-0000-4000-8000-000000000001', 'admin') $$,
    '42501',
    NULL,
    'User cannot insert admin role into user_roles'
);

SELECT throws_ok(
    $$ UPDATE public.profiles SET is_suspended = true WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001' $$,
    '42501',
    NULL,
    'User cannot update own profiles.is_suspended'
);

SELECT throws_ok(
    $$ UPDATE public.seller_profiles SET status = 'suspended' WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001' $$,
    '42501',
    NULL,
    'Seller cannot update own seller_profiles.status'
);

SELECT throws_ok(
    $$ UPDATE public.seller_profiles SET verification_status = 'verified' WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001' $$,
    '42501',
    NULL,
    'Seller cannot self-verify seller_profiles.verification_status'
);

SELECT throws_ok(
    $$ UPDATE public.seller_profiles SET is_featured = true WHERE id = 'aaaaaaaa-0000-4000-8000-000000000001' $$,
    '42501',
    NULL,
    'Seller cannot self-feature seller_profiles.is_featured'
);

SELECT throws_ok(
    $$ UPDATE public.products SET is_featured = true WHERE id = 'eeeeeeee-0000-4000-8000-000000000001' $$,
    '42501',
    NULL,
    'Seller cannot set products.is_featured'
);

SELECT throws_ok(
    $$ UPDATE public.products SET status = 'removed' WHERE id = 'eeeeeeee-0000-4000-8000-000000000001' $$,
    '42501',
    NULL,
    'Seller cannot directly set products.status to removed'
);

-- --------------------------------------------------------------------
-- 4. Anon cannot read drafts, phone numbers, or documents
-- --------------------------------------------------------------------
RESET ROLE;
SET LOCAL ROLE anon;

SELECT is(
    (SELECT count(*) FROM public.products WHERE status = 'draft'),
    0::bigint,
    'Anon cannot read draft products from base table'
);

SELECT is(
    (SELECT count(*) FROM public.public_products WHERE id = 'eeeeeeee-0000-4000-8000-000000000002'),
    0::bigint,
    'Anon cannot read draft products from public_products'
);

SELECT throws_ok(
    $$ SELECT phone FROM public.profiles LIMIT 1 $$,
    '42501',
    NULL,
    'Anon cannot read phone numbers from profiles'
);

SELECT throws_ok(
    $$ SELECT documents FROM public.seller_business_details LIMIT 1 $$,
    '42501',
    NULL,
    'Anon cannot read documents from seller_business_details'
);

-- --------------------------------------------------------------------
-- 5. Suspended seller's products vanish from public_products
-- --------------------------------------------------------------------
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'dddddddd-0000-4000-8000-000000000004', true);

SELECT public.admin_set_seller_moderation(
    'aaaaaaaa-0000-4000-8000-000000000001',
    NULL,
    'suspended',
    true,
    NULL,
    NULL
);

RESET ROLE;
SET LOCAL ROLE anon;
SELECT is(
    (SELECT count(*) FROM public.public_products WHERE seller_id = 'aaaaaaaa-0000-4000-8000-000000000001'),
    0::bigint,
    'Suspended seller products vanish from public_products'
);

-- --------------------------------------------------------------------
-- 6. User cannot upload to another user's storage path
-- --------------------------------------------------------------------
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-4000-8000-000000000002', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);

SELECT throws_ok(
    $$
    INSERT INTO storage.objects (bucket_id, name, owner)
    VALUES ('product-images', 'aaaaaaaa-0000-4000-8000-000000000001/hijack.jpg', 'bbbbbbbb-0000-4000-8000-000000000002')
    $$,
    '42501',
    NULL,
    'User B cannot upload to User A product-images storage path'
);

SELECT throws_ok(
    $$
    INSERT INTO storage.objects (bucket_id, name, owner)
    VALUES ('seller-docs', 'aaaaaaaa-0000-4000-8000-000000000001/fake-id.pdf', 'bbbbbbbb-0000-4000-8000-000000000002')
    $$,
    '42501',
    NULL,
    'User B cannot upload to User A seller-docs storage path'
);

SELECT is(
    (SELECT count(*) FROM storage.objects WHERE bucket_id = 'seller-docs'),
    0::bigint,
    'User B cannot read User A seller-docs objects'
);

SELECT * FROM finish();

ROLLBACK;
