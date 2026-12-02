import { describe, expect, it } from 'vitest';
import {
  pickAllowedColumns,
  PRODUCT_IMAGE_INSERT_COLUMNS,
  PRODUCT_INSERT_COLUMNS,
  PRODUCT_UPDATE_COLUMNS,
  PROFILE_UPDATE_COLUMNS,
  REPORT_INSERT_COLUMNS,
} from './allowlist';

describe('pickAllowedColumns', () => {
  it('allows only writable columns for products INSERT and strips restricted fields', () => {
    const payload = pickAllowedColumns(
      {
        seller_id: 'seller-1',
        category_id: 'cat-1',
        title: 'Leather Bag',
        description: 'Full-grain leather tote',
        condition: 'new',
        price_kobo: 1850000,
        stock_quantity: 2,
        location_city: 'Lekki',
        location_state: 'Lagos',
        status: 'draft',
        is_featured: true,
        published_at: '2026-12-01T00:00:00Z',
        removal_reason: 'none',
        slug: 'leather-bag',
        created_at: '2026-12-01T00:00:00Z',
        updated_at: '2026-12-01T00:00:00Z',
      },
      PRODUCT_INSERT_COLUMNS,
    );

    expect(Object.keys(payload).sort()).toEqual(
      [...PRODUCT_INSERT_COLUMNS].sort(),
    );
    expect(payload).not.toHaveProperty('status');
    expect(payload).not.toHaveProperty('is_featured');
    expect(payload).not.toHaveProperty('published_at');
    expect(payload).not.toHaveProperty('removal_reason');
    expect(payload).not.toHaveProperty('slug');
    expect(payload).not.toHaveProperty('created_at');
    expect(payload).not.toHaveProperty('updated_at');
  });

  it('allows only writable columns for products UPDATE and strips seller_id and status', () => {
    const payload = pickAllowedColumns(
      {
        seller_id: 'seller-1',
        category_id: 'cat-1',
        title: 'Leather Bag',
        description: 'Full-grain leather tote',
        condition: 'like_new',
        price_kobo: 1850000,
        stock_quantity: 1,
        location_city: 'Ikeja',
        location_state: 'Lagos',
        status: 'active',
        is_featured: true,
      },
      PRODUCT_UPDATE_COLUMNS,
    );

    expect(Object.keys(payload).sort()).toEqual(
      [...PRODUCT_UPDATE_COLUMNS].sort(),
    );
    expect(payload).not.toHaveProperty('seller_id');
    expect(payload).not.toHaveProperty('status');
    expect(payload).not.toHaveProperty('is_featured');
  });

  it('allows only writable columns for product_images INSERT and omits undefined alt_text', () => {
    const payload = pickAllowedColumns(
      {
        id: 'img-1',
        product_id: 'prod-1',
        storage_path: 'seller-1/prod-1/photo.jpg',
        sort_order: 0,
        alt_text: undefined,
        created_at: '2026-12-01T00:00:00Z',
      },
      PRODUCT_IMAGE_INSERT_COLUMNS,
    );

    expect(payload).toEqual({
      product_id: 'prod-1',
      storage_path: 'seller-1/prod-1/photo.jpg',
      sort_order: 0,
    });
    expect(payload).not.toHaveProperty('id');
    expect(payload).not.toHaveProperty('created_at');
  });

  it('allows only writable columns for profiles UPDATE and reports INSERT', () => {
    const profilePayload = pickAllowedColumns(
      {
        id: 'user-1',
        full_name: 'Adaeze',
        phone: '+2348000000000',
        city: 'Ikeja',
        state: 'Lagos',
        is_suspended: false,
        suspension_reason: null,
      },
      PROFILE_UPDATE_COLUMNS,
    );

    expect(Object.keys(profilePayload).sort()).toEqual(
      [...PROFILE_UPDATE_COLUMNS].sort(),
    );
    expect(profilePayload).not.toHaveProperty('is_suspended');

    const reportPayload = pickAllowedColumns(
      {
        reporter_id: 'user-1',
        target_type: 'product',
        target_id: 'prod-1',
        reason: 'counterfeit',
        details: 'Suspicious',
        status: 'resolved',
        reviewed_by: 'admin-1',
      },
      REPORT_INSERT_COLUMNS,
    );

    expect(Object.keys(reportPayload).sort()).toEqual(
      [...REPORT_INSERT_COLUMNS].sort(),
    );
    expect(reportPayload).not.toHaveProperty('status');
    expect(reportPayload).not.toHaveProperty('reviewed_by');
  });
});
