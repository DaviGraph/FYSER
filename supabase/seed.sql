-- ====================================================================
-- FYSER Development Seed Data (8 categories, 3 sellers, 12 products)
-- DEVELOPMENT ONLY — never run in production.
-- ====================================================================

-- 1. 8 Categories
INSERT INTO public.categories (id, slug, name, icon, sort_order) VALUES
    ('10000000-0000-4000-8000-000000000001', 'fashion',      'Fashion',       'shirt',      1),
    ('10000000-0000-4000-8000-000000000002', 'electronics',  'Electronics',   'laptop',     2),
    ('10000000-0000-4000-8000-000000000003', 'home-living',  'Home & Living', 'lamp',       3),
    ('10000000-0000-4000-8000-000000000004', 'accessories',  'Accessories',   'watch',      4),
    ('10000000-0000-4000-8000-000000000005', 'sports',       'Sports',        'dumbbell',   5),
    ('10000000-0000-4000-8000-000000000006', 'books',        'Books',         'book-open',  6),
    ('10000000-0000-4000-8000-000000000007', 'collectibles', 'Collectibles',  'gem',        7),
    ('10000000-0000-4000-8000-000000000008', 'other',        'Other',         'package',    8)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    icon = EXCLUDED.icon,
    sort_order = EXCLUDED.sort_order;

-- 2. 3 Demo Auth Users (triggers handle_new_user -> profiles + buyer role)
INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) VALUES
    (
        '20000000-0000-4000-8000-000000000001',
        '00000000-0000-0000-0000-000000000000',
        'authenticated', 'authenticated',
        'lagos.vintage@example.com', '$2a$10$abcdefghijklmnopqrstuv', now(),
        '{"provider":"email","providers":["email"]}', '{"full_name":"Adaeze Okafor"}', now(), now()
    ),
    (
        '20000000-0000-4000-8000-000000000002',
        '00000000-0000-0000-0000-000000000000',
        'authenticated', 'authenticated',
        'abuja.tech@example.com', '$2a$10$abcdefghijklmnopqrstuv', now(),
        '{"provider":"email","providers":["email"]}', '{"full_name":"Ibrahim Musa"}', now(), now()
    ),
    (
        '20000000-0000-4000-8000-000000000003',
        '00000000-0000-0000-0000-000000000000',
        'authenticated', 'authenticated',
        'ibadan.craft@example.com', '$2a$10$abcdefghijklmnopqrstuv', now(),
        '{"provider":"email","providers":["email"]}', '{"full_name":"Tunde Balogun"}', now(), now()
    )
ON CONFLICT (id) DO NOTHING;

-- Assign seller roles
INSERT INTO public.user_roles (user_id, role) VALUES
    ('20000000-0000-4000-8000-000000000001', 'seller'),
    ('20000000-0000-4000-8000-000000000002', 'seller'),
    ('20000000-0000-4000-8000-000000000003', 'seller')
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. 3 Sellers
INSERT INTO public.seller_profiles (
    id, store_name, store_slug, seller_type, verification_status, status, is_suspended, is_featured, city, state, bio
) VALUES
    (
        '20000000-0000-4000-8000-000000000001',
        'Lagos Vintage Finds', 'lagos-vintage-finds', 'individual',
        'verified', 'active', false, true,
        'Lekki', 'Lagos',
        'Curated pre-loved fashion, denim, and classic leather accessories in Lagos.'
    ),
    (
        '20000000-0000-4000-8000-000000000002',
        'Abuja Tech Hub', 'abuja-tech-hub', 'business',
        'verified', 'active', false, true,
        'Wuse II', 'FCT Abuja',
        'Tested laptops, audio gear, and smart home electronics with 30-day warranty.'
    ),
    (
        '20000000-0000-4000-8000-000000000003',
        'Ibadan Home & Craft', 'ibadan-home-craft', 'individual',
        'unverified', 'active', false, false,
        'Bodija', 'Oyo',
        'Handcrafted home decor, ceramics, and rare Nigerian literature.'
    )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.seller_business_details (seller_id, business_legal_name, contact_phone, contact_email) VALUES
    ('20000000-0000-4000-8000-000000000002', 'Abuja Tech Hub Ltd', '+2348099990002', 'support@abujatech.example.com')
ON CONFLICT (seller_id) DO NOTHING;

-- 4. 12 Products (all prices in integer kobo)
INSERT INTO public.products (
    id, seller_id, category_id, title, slug, description, condition, price_kobo, compare_at_price_kobo,
    stock_quantity, location_city, location_state, status, is_featured, published_at
) VALUES
    (
        '30000000-0000-4000-8000-000000000001',
        '20000000-0000-4000-8000-000000000001',
        (SELECT id FROM public.categories WHERE slug = 'fashion'),
        'Vintage Medium-Wash Denim Jacket', 'vintage-medium-wash-denim-jacket',
        'Classic medium-wash cotton denim jacket in great condition. Size L.',
        'like_new', 2500000, 3200000, 1, 'Lekki', 'Lagos', 'active', true, now() - interval '12 hours'
    ),
    (
        '30000000-0000-4000-8000-000000000002',
        '20000000-0000-4000-8000-000000000001',
        (SELECT id FROM public.categories WHERE slug = 'accessories'),
        'Minimalist Tan Leather Crossbody Bag', 'minimalist-tan-leather-crossbody-bag',
        'Handcrafted tan leather crossbody bag with brass hardware.',
        'like_new', 4200000, NULL, 1, 'Lekki', 'Lagos', 'active', false, now() - interval '1 day'
    ),
    (
        '30000000-0000-4000-8000-000000000003',
        '20000000-0000-4000-8000-000000000001',
        (SELECT id FROM public.categories WHERE slug = 'fashion'),
        'Linen Relaxed Summer Shirt', 'linen-relaxed-summer-shirt',
        'Breathable 100% linen button-down shirt in sand beige. Size M.',
        'new', 1850000, NULL, 3, 'Lekki', 'Lagos', 'active', false, now() - interval '2 days'
    ),
    (
        '30000000-0000-4000-8000-000000000004',
        '20000000-0000-4000-8000-000000000001',
        (SELECT id FROM public.categories WHERE slug = 'accessories'),
        'Classic Tortoiseshell Sunglasses', 'classic-tortoiseshell-sunglasses',
        'Polarized UV400 acetate sunglasses with hard case.',
        'good', 1200000, 1600000, 1, 'Lekki', 'Lagos', 'active', false, now() - interval '3 days'
    ),
    (
        '30000000-0000-4000-8000-000000000005',
        '20000000-0000-4000-8000-000000000002',
        (SELECT id FROM public.categories WHERE slug = 'electronics'),
        'Sony WH-1000XM4 Wireless Headphones', 'sony-wh-1000xm4-wireless-headphones',
        'Active noise cancelling over-ear headphones with original carrying case.',
        'good', 18500000, 21000000, 2, 'Wuse II', 'FCT Abuja', 'active', true, now() - interval '6 hours'
    ),
    (
        '30000000-0000-4000-8000-000000000006',
        '20000000-0000-4000-8000-000000000002',
        (SELECT id FROM public.categories WHERE slug = 'electronics'),
        'Keychron K2 Mechanical Keyboard', 'keychron-k2-mechanical-keyboard',
        'Wireless 75% mechanical keyboard with brown tactile switches.',
        'like_new', 6800000, NULL, 2, 'Wuse II', 'FCT Abuja', 'active', false, now() - interval '18 hours'
    ),
    (
        '30000000-0000-4000-8000-000000000007',
        '20000000-0000-4000-8000-000000000002',
        (SELECT id FROM public.categories WHERE slug = 'electronics'),
        'Anker 65W GaN USB-C Charger', 'anker-65w-gan-usb-c-charger',
        'Compact 3-port fast charger for laptops and phones.',
        'new', 3400000, NULL, 5, 'Wuse II', 'FCT Abuja', 'active', false, now() - interval '4 days'
    ),
    (
        '30000000-0000-4000-8000-000000000008',
        '20000000-0000-4000-8000-000000000002',
        (SELECT id FROM public.categories WHERE slug = 'sports'),
        'Adjustable Cast Iron Dumbbell Set (20kg)', 'adjustable-cast-iron-dumbbell-set',
        'Pair of spin-lock dumbbells with rubberized plates.',
        'good', 5500000, NULL, 1, 'Wuse II', 'FCT Abuja', 'active', false, now() - interval '5 days'
    ),
    (
        '30000000-0000-4000-8000-000000000009',
        '20000000-0000-4000-8000-000000000003',
        (SELECT id FROM public.categories WHERE slug = 'home-living'),
        'Warm Brass Study Desk Lamp', 'warm-brass-study-desk-lamp',
        'Modern matte-brass study and bedside lamp with warm LED bulb.',
        'new', 3150000, NULL, 4, 'Bodija', 'Oyo', 'active', true, now() - interval '8 hours'
    ),
    (
        '30000000-0000-4000-8000-000000000010',
        '20000000-0000-4000-8000-000000000003',
        (SELECT id FROM public.categories WHERE slug = 'home-living'),
        'Hand-Thrown Ceramic Pour-Over Set', 'hand-thrown-ceramic-pour-over-set',
        'Speckled stoneware coffee dripper and matching mug.',
        'new', 2200000, NULL, 3, 'Bodija', 'Oyo', 'active', false, now() - interval '2 days'
    ),
    (
        '30000000-0000-4000-8000-000000000011',
        '20000000-0000-4000-8000-000000000003',
        (SELECT id FROM public.categories WHERE slug = 'books'),
        'Half of a Yellow Sun (Hardcover)', 'half-of-a-yellow-sun-hardcover',
        'Clean hardcover edition with dust jacket intact.',
        'like_new', 950000, NULL, 1, 'Bodija', 'Oyo', 'active', false, now() - interval '6 days'
    ),
    (
        '30000000-0000-4000-8000-000000000012',
        '20000000-0000-4000-8000-000000000003',
        (SELECT id FROM public.categories WHERE slug = 'collectibles'),
        'Vintage 1970s Film Camera (Decor / Parts)', 'vintage-1970s-film-camera',
        'Classic rangefinder body for collectors or shelf display.',
        'fair', 4800000, NULL, 1, 'Bodija', 'Oyo', 'active', false, now() - interval '7 days'
    )
ON CONFLICT (id) DO NOTHING;

-- 5. Product Images
INSERT INTO public.product_images (id, product_id, storage_path, image_url, display_order) VALUES
    ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'seed/denim-jacket.jpg', 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002', 'seed/leather-bag.jpg',  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003', 'seed/linen-shirt.jpg',  'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000004', 'seed/sunglasses.jpg',   'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000005', 'seed/headphones.jpg',   'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000006', '30000000-0000-4000-8000-000000000006', 'seed/keyboard.jpg',     'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000007', '30000000-0000-4000-8000-000000000007', 'seed/charger.jpg',      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000008', '30000000-0000-4000-8000-000000000008', 'seed/dumbbells.jpg',    'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000009', '30000000-0000-4000-8000-000000000009', 'seed/desk-lamp.jpg',    'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000010', '30000000-0000-4000-8000-000000000010', 'seed/ceramic-set.jpg',  'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000011', 'seed/book.jpg',         'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80', 0),
    ('40000000-0000-4000-8000-000000000012', '30000000-0000-4000-8000-000000000012', 'seed/film-camera.jpg',  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80', 0)
ON CONFLICT (id) DO NOTHING;
