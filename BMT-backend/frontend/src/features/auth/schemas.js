import { z } from 'zod/mini';

// zod/mini: same validation as `zod`, a fraction of the bundle. Checks run in order, so
// `z.trim()` comes first and every later check sees the trimmed value.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const email = z.string().check(z.trim(), z.minLength(1, 'Enter your e-mail'), z.regex(EMAIL, 'Enter a valid e-mail address'));

export const newPassword = z
  .string()
  .check(
    z.minLength(8, 'Use at least 8 characters'),
    z.regex(/[A-Za-z]/, 'Include at least one letter'),
    z.regex(/\d/, 'Include at least one number'),
  );

export const name = (label) =>
  z
    .string()
    .check(
      z.trim(),
      z.minLength(1, `Enter your ${label}`),
      z.maxLength(50, 'That looks too long'),
      z.regex(/^[\p{L}\s'.-]+$/u, 'Use letters only'),
    );

export const signInSchema = z.object({
  email,
  password: z.string().check(z.minLength(1, 'Enter your password')),
});

export const signUpSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
  email,
  password: newPassword,
});

export const emailSchema = z.object({ email });

export const resetPasswordSchema = z.object({ password: newPassword });
