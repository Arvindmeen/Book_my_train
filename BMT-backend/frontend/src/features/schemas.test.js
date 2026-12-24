import { describe, expect, it } from 'vitest';
import { signInSchema, signUpSchema } from './auth/schemas';
import { profileSchema } from './account/schemas';
import { passengerSchema } from './booking/schema';

/** First message per field, as react-hook-form shows them. */
const firstErrors = (schema, value) => {
  const result = schema.safeParse(value);
  if (result.success) return {};
  const out = {};
  for (const issue of result.error.issues) out[issue.path.join('.')] ??= issue.message;
  return out;
};

describe('auth schemas', () => {
  it('trims the e-mail before checking it', () => {
    expect(signInSchema.parse({ email: '  asha@example.com ', password: 'x' }).email).toBe('asha@example.com');
  });

  it('explains what is wrong with each field', () => {
    expect(firstErrors(signInSchema, { email: 'asha@example', password: '' })).toEqual({
      email: 'Enter a valid e-mail address',
      password: 'Enter your password',
    });
    expect(firstErrors(signUpSchema, { firstName: 'R2D2', lastName: ' ', email: 'a@b.co', password: 'password' })).toEqual({
      firstName: 'Use letters only',
      lastName: 'Enter your last name',
      password: 'Include at least one number',
    });
  });
});

describe('profileSchema', () => {
  const base = { firstName: 'Asha', lastName: 'Verma', gender: '', dateOfBirth: '', berthPreference: 'NO_PREF' };

  it('normalises Indian mobile numbers', () => {
    expect(profileSchema.parse({ ...base, phone: '+91 98765-43210' }).phone).toBe('9876543210');
    expect(profileSchema.parse({ ...base, phone: '' }).phone).toBe('');
  });

  it('rejects numbers that are not Indian mobiles', () => {
    expect(firstErrors(profileSchema, { ...base, phone: '12345' })).toEqual({ phone: 'Enter a 10-digit mobile number' });
  });
});

describe('passengerSchema', () => {
  it('reads age from the text input as a number', () => {
    expect(passengerSchema.parse({ name: ' Asha Verma ', age: '68', gender: 'FEMALE' })).toEqual({
      name: 'Asha Verma',
      age: 68,
      gender: 'FEMALE',
      berthPreference: 'NO_PREF',
    });
  });

  it.each([
    ['', 'Enter age'],
    ['abc', 'Enter age'],
    ['200', 'Enter a valid age'],
    ['4.5', 'Enter age in years'],
  ])('age %j → %s', (age, message) => {
    expect(firstErrors(passengerSchema, { name: 'Asha', age, gender: 'FEMALE' }).age).toBe(message);
  });

  it('asks for a gender', () => {
    expect(firstErrors(passengerSchema, { name: 'Asha', age: '30', gender: '' }).gender).toBe('Choose one');
  });
});
