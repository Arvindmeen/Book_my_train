import { z } from 'zod/mini';
import { differenceInYears, isValid, parseISO } from 'date-fns';
import { name, newPassword } from '@/features/auth/schemas';

export const profileSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
  phone: z
    .pipe(
      z.string().check(z.trim()),
      z.transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')),
    )
    .check(z.refine((v) => v === '' || /^[6-9]\d{9}$/.test(v), 'Enter a 10-digit mobile number')),
  gender: z.enum(['', 'MALE', 'FEMALE', 'OTHER']),
  dateOfBirth: z.string().check(
    z.refine((v) => {
      if (!v) return true;
      const date = parseISO(v);
      const age = differenceInYears(new Date(), date);
      return isValid(date) && age >= 0 && age <= 120;
    }, 'Enter a valid date of birth'),
  ),
  berthPreference: z.string(),
});

export const passwordSchema = z.object({
  currentPassword: z.string().check(z.minLength(1, 'Enter your current password')),
  newPassword,
});

/** User from the API → form values (empty strings, never null, so inputs stay controlled). */
export function toProfileForm(user) {
  return {
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    phone: user?.phone ?? '',
    gender: ['MALE', 'FEMALE', 'OTHER'].includes(user?.gender?.toUpperCase()) ? user.gender.toUpperCase() : '',
    dateOfBirth: user?.dateOfBirth?.slice(0, 10) ?? '',
    berthPreference: user?.berthPreference ?? 'NO_PREF',
  };
}
