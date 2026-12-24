import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canCancel, groupTrips } from './tripView';

const NOW = new Date(2026, 11, 24, 12, 0);
const booking = (id, status, departureDate, createdAt = '2026-12-20T10:00:00Z') => ({ id, status, departureDate, createdAt });

describe('groupTrips', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it('splits upcoming (soonest first) from past (latest first)', () => {
    const { upcoming, past } = groupTrips(
      [
        booking('later', 'CONFIRMED', '2027-01-18'),
        booking('soon', 'WAITLISTED', '2027-01-03'),
        booking('travelled', 'CONFIRMED', '2026-11-12'),
        booking('cancelled', 'CANCELLED', '2026-12-30'),
      ],
      NOW,
    );
    expect(upcoming.map((b) => b.id)).toEqual(['soon', 'later']);
    expect(past.map((b) => b.id)).toEqual(['cancelled', 'travelled']);
  });

  it('leaves out failed, expired and long-abandoned payment attempts', () => {
    const { upcoming, past } = groupTrips(
      [
        booking('failed', 'FAILED', '2027-01-03'),
        booking('expired', 'EXPIRED', '2027-01-03'),
        booking('abandoned', 'PAYMENT_PENDING', '2027-01-03', '2026-12-24T06:00:00Z'),
        booking('paying', 'PAYMENT_PENDING', '2027-01-03', new Date(NOW.getTime() - 5 * 60_000).toISOString()),
      ],
      NOW,
    );
    expect(upcoming.map((b) => b.id)).toEqual(['paying']);
    expect(past).toEqual([]);
  });

  it('allows cancelling active bookings only before the travel day has passed', () => {
    expect(canCancel(booking('a', 'CONFIRMED', '2026-12-24'))).toBe(true); // travelling today
    expect(canCancel(booking('b', 'CONFIRMED', '2026-12-23'))).toBe(false);
    expect(canCancel(booking('c', 'CANCELLED', '2027-01-01'))).toBe(false);
    expect(canCancel(booking('d', 'PAYMENT_PENDING', '2027-01-01'))).toBe(true);
  });
});
