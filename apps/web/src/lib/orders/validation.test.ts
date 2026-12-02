import { describe, expect, it } from 'vitest';
import {
  checkoutAddressSchema,
  createReviewSchema,
  sellerOrderStatusSchema,
} from './validation';

const UUID = '11111111-1111-4111-8111-111111111111';

describe('checkoutAddressSchema', () => {
  it('accepts valid Nigerian delivery details', () => {
    const res = checkoutAddressSchema.safeParse({
      recipientName: 'Chidi Okafor',
      phone: '08012345678',
      state: 'Lagos',
      city: 'Lekki',
      addressLine: '14 Admiralty Way, Lekki Phase 1',
      landmark: 'Near Mega Chicken',
    });
    expect(res.success).toBe(true);
  });

  it('rejects incomplete address', () => {
    const res = checkoutAddressSchema.safeParse({
      recipientName: 'A',
      phone: '123',
      state: 'Lagos',
      city: 'L',
      addressLine: '14',
    });
    expect(res.success).toBe(false);
  });
});

describe('sellerOrderStatusSchema', () => {
  it('requires courier name when shipping', () => {
    const missing = sellerOrderStatusSchema.safeParse({
      orderId: UUID,
      status: 'shipped',
    });
    expect(missing.success).toBe(false);

    const valid = sellerOrderStatusSchema.safeParse({
      orderId: UUID,
      status: 'shipped',
      courier: 'GIG Logistics',
      tracking: 'AWB-12345',
    });
    expect(valid.success).toBe(true);
  });
});

describe('createReviewSchema', () => {
  it('enforces 1..5 rating bounds', () => {
    expect(
      createReviewSchema.safeParse({ orderItemId: UUID, rating: 5 }).success,
    ).toBe(true);
    expect(
      createReviewSchema.safeParse({ orderItemId: UUID, rating: 6 }).success,
    ).toBe(false);
  });
});
