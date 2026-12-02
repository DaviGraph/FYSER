import { z } from 'zod';

export const resolveReportSchema = z.object({
  reportId: z.string().uuid('Invalid report ID.'),
  status: z.enum(['reviewing', 'resolved', 'dismissed']),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
});

export const sellerModerationSchema = z.object({
  sellerId: z.string().uuid('Invalid seller ID.'),
  status: z.enum(['active', 'suspended']).optional(),
  verificationStatus: z
    .enum(['unverified', 'pending', 'verified', 'rejected'])
    .optional(),
  isFeatured: z.boolean().optional(),
  rejectionReason: z.string().trim().max(500).optional().or(z.literal('')),
});

export const productModerationSchema = z.object({
  productId: z.string().uuid('Invalid product ID.'),
  status: z.enum(['active', 'draft', 'archived', 'removed']).optional(),
  isFeatured: z.boolean().optional(),
  reason: z.string().trim().max(500).optional().or(z.literal('')),
});

export const userSuspensionSchema = z.object({
  userId: z.string().uuid('Invalid user ID.'),
  suspend: z.boolean(),
  reason: z.string().trim().max(500).optional().or(z.literal('')),
});

export const userRoleSchema = z.object({
  userId: z.string().uuid('Invalid user ID.'),
  role: z.enum(['admin', 'moderator', 'seller', 'buyer']),
  grant: z.boolean(),
});
