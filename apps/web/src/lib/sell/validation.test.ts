import { describe, expect, it } from 'vitest';
import { mapBecomeSellerError, mapPublishProductError } from './errors';
import {
  productFormSchema,
  reportSchema,
  sellerOnboardingSchema,
  slugifyStoreName,
} from './validation';

describe('slugifyStoreName', () => {
  it('converts store names into lowercase hyphenated slugs', () => {
    expect(slugifyStoreName('Adaeze Craft Studio!')).toBe('adaeze-craft-studio');
    expect(slugifyStoreName('  Lagos   Tech  99  ')).toBe('lagos-tech-99');
  });
});

describe('sellerOnboardingSchema', () => {
  it('accepts valid individual seller details', () => {
    const res = sellerOnboardingSchema.safeParse({
      sellerType: 'individual',
      storeName: 'Adaeze Crafts',
      storeSlug: 'adaeze-crafts',
      city: 'Ikeja',
      state: 'Lagos',
      bio: 'Handmade leather goods',
    });
    expect(res.success).toBe(true);
  });

  it('rejects invalid store slug characters', () => {
    const res = sellerOnboardingSchema.safeParse({
      sellerType: 'individual',
      storeName: 'Adaeze Crafts',
      storeSlug: 'Adaeze_Crafts',
      city: 'Ikeja',
      state: 'Lagos',
    });
    expect(res.success).toBe(false);
  });

  it('requires registeredName and rcNumber for business sellers', () => {
    const missing = sellerOnboardingSchema.safeParse({
      sellerType: 'business',
      storeName: 'FYSER Gadgets',
      storeSlug: 'fyser-gadgets',
      city: 'Wuse',
      state: 'FCT Abuja',
    });
    expect(missing.success).toBe(false);

    const valid = sellerOnboardingSchema.safeParse({
      sellerType: 'business',
      storeName: 'FYSER Gadgets',
      storeSlug: 'fyser-gadgets',
      city: 'Wuse',
      state: 'FCT Abuja',
      registeredName: 'FYSER Gadgets Ltd',
      rcNumber: 'RC-123456',
    });
    expect(valid.success).toBe(true);
  });
});

describe('productFormSchema', () => {
  it('validates a complete product form payload', () => {
    const res = productFormSchema.safeParse({
      title: 'Leather Tote Bag',
      categoryId: '11111111-1111-4111-8111-111111111111',
      condition: 'new',
      priceNaira: '18500',
      stockQuantity: 3,
      locationCity: 'Lekki',
      locationState: 'Lagos',
      description: 'Hand-stitched full-grain leather tote bag.',
    });
    expect(res.success).toBe(true);
  });

  it('rejects zero or negative prices', () => {
    const res = productFormSchema.safeParse({
      title: 'Leather Tote Bag',
      categoryId: '11111111-1111-4111-8111-111111111111',
      condition: 'new',
      priceNaira: '0',
      stockQuantity: 1,
      locationCity: 'Lekki',
      locationState: 'Lagos',
      description: 'Hand-stitched full-grain leather tote bag.',
    });
    expect(res.success).toBe(false);
  });
});

describe('reportSchema', () => {
  it('accepts fixed report reasons only', () => {
    const valid = reportSchema.safeParse({
      targetType: 'product',
      targetId: '11111111-1111-4111-8111-111111111111',
      reason: 'counterfeit',
      details: 'Fake branding',
    });
    expect(valid.success).toBe(true);

    const invalid = reportSchema.safeParse({
      targetType: 'product',
      targetId: '11111111-1111-4111-8111-111111111111',
      reason: 'spam',
    });
    expect(invalid.success).toBe(false);
  });
});

describe('RPC error mappers', () => {
  it('maps unconfirmed email and duplicate slug errors cleanly', () => {
    expect(mapBecomeSellerError({ message: 'Email not confirmed' })).toContain(
      'confirm your email',
    );
    expect(
      mapBecomeSellerError({ code: '23505', message: 'duplicate store_slug' }),
    ).toContain('already taken');
  });

  it('maps publish_product photo and stock errors cleanly', () => {
    expect(
      mapPublishProductError({ message: 'Product must have at least one image' }),
    ).toContain('at least one product photo');
    expect(
      mapPublishProductError({ message: 'Product is out of stock' }),
    ).toContain('out of stock');
  });
});
