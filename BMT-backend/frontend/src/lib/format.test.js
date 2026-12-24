import { describe, expect, it } from 'vitest';
import { formatDuration, formatMoney, fromISODate, plural, toISODate } from './format';

describe('formatMoney', () => {
  it('formats rupees the Indian way, without paise', () => {
    expect(formatMoney(123456)).toBe('₹1,23,456');
    expect(formatMoney(2015.4)).toBe('₹2,015');
  });
  it('shows a dash when there is no amount', () => {
    expect(formatMoney(null)).toBe('—');
    expect(formatMoney(undefined)).toBe('—');
  });
});

describe('ISO dates', () => {
  it('round-trips a local date without shifting to UTC', () => {
    const date = new Date(2026, 11, 31, 23, 30);
    expect(toISODate(date)).toBe('2026-12-31');
    expect(toISODate(fromISODate('2027-01-03'))).toBe('2027-01-03');
  });
});

describe('formatDuration', () => {
  it.each([
    [940, '15h 40m'],
    [65, '1h 05m'],
    [45, '45m'],
    [null, '—'],
    [NaN, '—'],
  ])('%s minutes → %s', (minutes, text) => expect(formatDuration(minutes)).toBe(text));
});

describe('plural', () => {
  it('uses the singular only for exactly one', () => {
    expect(plural(1, 'stop')).toBe('1 stop');
    expect(plural(0, 'stop')).toBe('0 stops');
    expect(plural(2, 'coach', 'coaches')).toBe('2 coaches');
  });
});
