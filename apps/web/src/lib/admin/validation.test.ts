import { describe, expect, it } from 'vitest';
import { profileFormSchema } from '@/lib/account/validation';
import {
  productModerationSchema,
  resolveReportSchema,
  sellerModerationSchema,
  userRoleSchema,
} from './validation';

describe('profileFormSchema', () => {
  it('validates valid profile details', () => {
    const res = profileFormSchema.safeParse({
      fullName: 'Adaeze Okafor',
      phone: '+2348000000000',
      city: 'Ikeja',
      state: 'Lagos',
    });
    expect(res.success).toBe(true);
  });

  it('rejects short full names', () => {
    const res = profileFormSchema.safeParse({ fullName: 'A' });
    expect(res.success).toBe(false);
  });
});

describe('admin moderation schemas', () => {
  const validId = '11111111-1111-4111-8111-111111111111';

  it('validates resolveReportSchema', () => {
    expect(
      resolveReportSchema.safeParse({
        reportId: validId,
        status: 'resolved',
        notes: 'Verified and handled',
      }).success,
    ).toBe(true);
  });

  it('validates sellerModerationSchema and productModerationSchema', () => {
    expect(
      sellerModerationSchema.safeParse({
        sellerId: validId,
        verificationStatus: 'verified',
      }).success,
    ).toBe(true);

    expect(
      productModerationSchema.safeParse({
        productId: validId,
        status: 'removed',
        reason: 'Policy violation',
      }).success,
    ).toBe(true);
  });

  it('validates userRoleSchema', () => {
    expect(
      userRoleSchema.safeParse({
        userId: validId,
        role: 'admin',
        grant: true,
      }).success,
    ).toBe(true);
  });
});
