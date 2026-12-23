import { z } from 'zod';

export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'] as const;
export const TRANSACTION_TYPES = ['Income', 'Expense'] as const;

const MAX_AMOUNT = 999_999_999_999.99; // numeric(14, 2)

const DATE_MESSAGE = 'Date must be a real date in YYYY-MM-DD format.';
const date = z.iso.date(DATE_MESSAGE).refine((d) => !d.startsWith('0000'), DATE_MESSAGE);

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
  date,
  type: z.enum(TRANSACTION_TYPES),
});

export const updateTransactionSchema = createTransactionSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update.');

export const listQuerySchema = z
  .strictObject({
    category: z.enum(CATEGORIES).optional(),
    type: z.enum(TRANSACTION_TYPES).optional(),
    startDate: date.optional(),
    endDate: date.optional(),
    page: z.coerce.number().int().min(1).max(1_000_000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine((q) => !q.startDate || !q.endDate || q.startDate <= q.endDate, {
    path: ['endDate'],
    message: 'endDate must not be before startDate.',
  });

export const idParamSchema = z.object({ id: z.uuid('Transaction id must be a UUID.') });

export type NewTransaction = z.infer<typeof createTransactionSchema>;
export type TransactionChanges = z.infer<typeof updateTransactionSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
