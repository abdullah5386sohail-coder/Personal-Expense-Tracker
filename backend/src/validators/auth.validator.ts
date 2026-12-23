import { z } from 'zod';

const email = z.string('Email is required.').trim().toLowerCase().pipe(z.email('Enter a valid email address.').max(254));

export const registerSchema = z.strictObject({
  email,
  password: z
    .string('Password is required.')
    .min(8, 'Password must be at least 8 characters.')
    // bcrypt, which Supabase uses, only accepts 72 bytes.
    .refine((p) => Buffer.byteLength(p) <= 72, 'Password must be at most 72 bytes.'),
});

export const loginSchema = z.strictObject({ email, password: z.string('Password is required.').min(1, 'Password is required.') });

export const refreshSchema = z.strictObject({ refreshToken: z.string('refreshToken is required.').min(1, 'refreshToken is required.') });

export type Credentials = z.infer<typeof registerSchema>;
