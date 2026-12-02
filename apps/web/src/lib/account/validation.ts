import { z } from 'zod';

export const profileFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(100, 'Full name must be 100 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .max(25, 'Phone number must be 25 characters or fewer.')
    .optional()
    .or(z.literal('')),
  city: z
    .string()
    .trim()
    .max(80, 'City must be 80 characters or fewer.')
    .optional()
    .or(z.literal('')),
  state: z
    .string()
    .trim()
    .max(80, 'State must be 80 characters or fewer.')
    .optional()
    .or(z.literal('')),
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;
