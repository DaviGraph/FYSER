import { z } from 'zod';
import { NIGERIA_STATES } from '@/lib/constants/nigeria';

export const checkoutAddressSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(2, 'Enter the recipient full name.')
    .max(100, 'Recipient name is too long.'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number.')
    .max(20, 'Phone number is too long.'),
  state: z.enum(NIGERIA_STATES, {
    errorMap: () => ({ message: 'Select a valid state.' }),
  }),
  city: z
    .string()
    .trim()
    .min(2, 'Enter a city or town.')
    .max(80, 'City is too long.'),
  addressLine: z
    .string()
    .trim()
    .min(5, 'Enter a full delivery address.')
    .max(240, 'Address is too long.'),
  landmark: z
    .string()
    .trim()
    .max(160, 'Landmark is too long.')
    .optional()
    .or(z.literal('')),
});

export const savedAddressSchema = checkoutAddressSchema.extend({
  label: z
    .string()
    .trim()
    .max(40, 'Label is too long.')
    .optional()
    .or(z.literal('')),
  isDefault: z.boolean().optional(),
});

export const sellerOrderStatusSchema = z
  .object({
    orderId: z.string().uuid('Invalid order ID.'),
    status: z.enum(['processing', 'shipped', 'delivered', 'refund_pending']),
    courier: z.string().trim().max(80, 'Courier name is too long.').optional(),
    tracking: z
      .string()
      .trim()
      .max(300, 'Tracking note is too long.')
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.status === 'shipped' && (!val.courier || val.courier.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['courier'],
        message: 'Enter the courier or rider name before marking as shipped.',
      });
    }
  });

export const createReviewSchema = z.object({
  orderItemId: z.string().uuid('Invalid order item ID.'),
  rating: z.coerce
    .number()
    .int()
    .min(1, 'Rating must be between 1 and 5.')
    .max(5, 'Rating must be between 1 and 5.'),
  comment: z
    .string()
    .trim()
    .max(1000, 'Review comment must be 1000 characters or less.')
    .optional()
    .or(z.literal('')),
});

export const advertRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Enter a campaign or advert title.')
    .max(120, 'Title must be 120 characters or less.'),
  productId: z.string().uuid().optional().or(z.literal('')),
  message: z
    .string()
    .trim()
    .max(1000, 'Message must be 1000 characters or less.')
    .optional()
    .or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
});

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;
export type SavedAddressInput = z.infer<typeof savedAddressSchema>;
export type SellerOrderStatusInput = z.infer<typeof sellerOrderStatusSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type AdvertRequestInput = z.infer<typeof advertRequestSchema>;
