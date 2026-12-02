import { z } from 'zod';
import { nairaToKobo } from '@/lib/money';

export const STORE_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const sellerOnboardingSchema = z
  .object({
    sellerType: z.enum(['individual', 'business'], {
      message: 'Choose Individual or Business.',
    }),
    storeName: z
      .string()
      .trim()
      .min(2, 'Store name must be at least 2 characters.')
      .max(80, 'Store name must be 80 characters or fewer.'),
    storeSlug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Store URL slug must be at least 3 characters.')
      .max(50, 'Store URL slug must be 50 characters or fewer.')
      .regex(
        STORE_SLUG_REGEX,
        'Use only lowercase letters, numbers, and hyphens (no leading, trailing, or consecutive hyphens).',
      ),
    city: z
      .string()
      .trim()
      .min(2, 'City must be at least 2 characters.')
      .max(80, 'City must be 80 characters or fewer.'),
    state: z
      .string()
      .trim()
      .min(2, 'Please select a state.')
      .max(80, 'State must be 80 characters or fewer.'),
    bio: z
      .string()
      .trim()
      .max(500, 'Bio must be 500 characters or fewer.')
      .optional()
      .or(z.literal('')),
    registeredName: z
      .string()
      .trim()
      .max(120, 'Registered business name must be 120 characters or fewer.')
      .optional()
      .or(z.literal('')),
    rcNumber: z
      .string()
      .trim()
      .max(40, 'RC number must be 40 characters or fewer.')
      .optional()
      .or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.sellerType === 'business') {
      if (!data.registeredName || data.registeredName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['registeredName'],
          message: 'Registered business name is required for business sellers.',
        });
      }
      if (!data.rcNumber || data.rcNumber.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['rcNumber'],
          message: 'RC number is required for business sellers.',
        });
      }
    }
  });

export type SellerOnboardingInput = z.infer<typeof sellerOnboardingSchema>;

export const productFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Product title must be at least 3 characters.')
    .max(120, 'Product title must be 120 characters or fewer.'),
  categoryId: z.string().uuid('Please choose a valid category.'),
  condition: z.enum(['new', 'like_new', 'good', 'fair'], {
    message: 'Please choose a valid condition.',
  }),
  priceNaira: z
    .string()
    .trim()
    .refine((val) => {
      const num = Number(val.replace(/,/g, ''));
      return Number.isFinite(num) && num > 0 && nairaToKobo(num) >= 100;
    }, 'Enter a valid price of at least ₦1.'),
  stockQuantity: z.coerce
    .number({ invalid_type_error: 'Quantity must be a whole number.' })
    .int('Quantity must be a whole number.')
    .min(0, 'Quantity cannot be negative.')
    .max(100000, 'Quantity is too large.'),
  locationCity: z
    .string()
    .trim()
    .min(2, 'City must be at least 2 characters.')
    .max(80, 'City must be 80 characters or fewer.'),
  locationState: z
    .string()
    .trim()
    .min(2, 'Please select a state.')
    .max(80, 'State must be 80 characters or fewer.'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(4000, 'Description must be 4000 characters or fewer.'),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const reportSchema = z.object({
  targetType: z.enum(['product', 'seller']),
  targetId: z.string().uuid('Invalid target identifier.'),
  reason: z.enum(
    ['counterfeit', 'prohibited_item', 'scam', 'misleading', 'abusive', 'other'],
    { message: 'Please select a reason.' },
  ),
  details: z
    .string()
    .trim()
    .max(1000, 'Details must be 1000 characters or fewer.')
    .optional()
    .or(z.literal('')),
});

export type ReportInput = z.infer<typeof reportSchema>;

export function slugifyStoreName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}
