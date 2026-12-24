import { z } from 'zod/mini';
import { MAX_PASSENGERS } from './status';

export const GENDERS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

export const BERTHS = [
  { value: 'NO_PREF', label: 'No preference' },
  { value: 'LOWER', label: 'Lower' },
  { value: 'MIDDLE', label: 'Middle' },
  { value: 'UPPER', label: 'Upper' },
  { value: 'SIDE_LOWER', label: 'Side lower' },
  { value: 'SIDE_UPPER', label: 'Side upper' },
];

/** Sleeper / AC tier classes have berths; chair-car and seating classes don't. */
export const hasBerths = (travelClass) => ['1A', '2A', '3A', 'SL'].includes(travelClass);

export const passengerSchema = z.object({
  name: z
    .string()
    .check(
      z.trim(),
      z.minLength(2, 'Enter the full name'),
      z.maxLength(60, 'That looks too long'),
      z.regex(/^[\p{L}\s'.-]+$/u, 'Use letters only'),
    ),
  age: z.coerce
    .number({ error: 'Enter age' })
    .check(z.gte(1, 'Enter age'), z.lte(120, 'Enter a valid age'), z.refine(Number.isInteger, 'Enter age in years')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER'], { error: 'Choose one' }),
  berthPreference: z._default(z.string(), 'NO_PREF'),
});

export const bookingFormSchema = z.object({
  passengers: z.array(passengerSchema).check(z.minLength(1), z.maxLength(MAX_PASSENGERS)),
});

export const emptyPassenger = () => ({ name: '', age: '', gender: '', berthPreference: 'NO_PREF' });
