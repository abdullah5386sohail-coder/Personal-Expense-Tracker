import { z } from 'zod';

export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'] as const;
export const TRANSACTION_TYPES = ['Income', 'Expense'] as const;

const MAX_AMOUNT = 999_999_999_999.99; // numeric(14, 2)

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const registerSchema = z.strictObject({
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    // bcrypt, which Supabase uses, only accepts 72 bytes.
    .refine((p) => Buffer.byteLength(p) <= 72, 'Password must be at most 72 bytes.'),
});

export const loginSchema = z.strictObject({ email, password: z.string().min(1) });

export const refreshSchema = z.strictObject({ refreshToken: z.string().min(1) });

// Strict objects: sending user_id, id or totals is rejected rather than ignored.
export const createTransactionSchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(200)
    .refine((t) => !t.includes('\0'), 'Title contains an invalid character.'),
  amount: z
    .number()
    .positive('Amount must be greater than 0.')
    .max(MAX_AMOUNT)
    .refine((n) => Number(n.toFixed(2)) === n, 'Amount can have at most 2 decimal places.'),
  category: z.enum(CATEGORIES),
  date: z.iso
    .date('Date must be a real date in YYYY-MM-DD format.')
    .refine((d) => !d.startsWith('0000'), 'Date must be a real date in YYYY-MM-DD format.'),
  type: z.enum(TRANSACTION_TYPES),
});

export const updateTransactionSchema = createTransactionSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update.');

export const listQuerySchema = z.strictObject({
  category: z.enum(CATEGORIES).optional(),
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const idParamSchema = z.object({ id: z.uuid() });
