import { z } from 'zod';
import { CATEGORIES, TRANSACTION_TYPES } from '../types';

// These rules mirror the backend, which validates everything again.

const MAX_AMOUNT = 999_999_999_999.99;
// Digits with optional thousands separators and up to 2 decimals: 5000, 5,000 or 1,00,000.50
const AMOUNT = /^(\d+|\d{1,3}(,\d{2,3})*,\d{3})(\.\d{1,2})?$/;

export const transactionSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200, 'Use at most 200 characters.'),
  amount: z
    .string()
    .trim()
    .min(1, 'Enter an amount.')
    .regex(AMOUNT, { message: 'Enter a positive number with up to 2 decimals, such as 1500 or 99.50.', abort: true })
    .transform((value) => Number(value.replaceAll(',', '')))
    .pipe(z.number().positive('Amount must be greater than 0.').max(MAX_AMOUNT, 'This amount is too large.')),
  category: z.string().pipe(z.enum(CATEGORIES, 'Select a category.')),
  date: z.iso.date('Enter a valid date.').refine((d) => !d.startsWith('0000'), 'Enter a valid date.'),
  type: z.string('Select Income or Expense.').pipe(z.enum(TRANSACTION_TYPES, 'Select Income or Expense.')),
});

const email = z.string().trim().min(1, 'Enter your email address.').pipe(z.email('Enter a valid email address.'));

export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password.') });

export const registerSchema = z
  .object({
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .refine((p) => new TextEncoder().encode(p).length <= 72, 'This password is too long.'),
    confirmPassword: z.string().min(1, 'Enter the password again.'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords do not match.',
    when: ({ value }) => Boolean((value as { confirmPassword?: string }).confirmPassword),
  });
