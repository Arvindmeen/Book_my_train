import { describe, expect, it } from 'vitest';
import { buildSeats, coachCount } from './seatPlan';

describe('buildSeats', () => {
  const seats = buildSeats([
    { travelClass: '2A', seats: 50, fare: '2400' },
    { travelClass: 'SL', seats: 3, fare: 640 },
  ]);

  it('numbers seats across the whole train', () => {
    expect(seats).toHaveLength(53);
    expect(seats.map((s) => s.seatNumber)).toEqual(Array.from({ length: 53 }, (_, i) => i + 1));
  });

  it('fills coaches in order using the class coach size', () => {
    expect(seats[47].coach).toBe('A1'); // 48th seat: last of A1
    expect(seats[48].coach).toBe('A2');
    expect(seats[50]).toMatchObject({ travelClass: 'SL', coach: 'S1', seatType: 'LOWER', price: 640 });
  });

  it('follows the class berth pattern and stores numeric fares', () => {
    expect(seats.slice(0, 6).map((s) => s.seatType)).toEqual(['LOWER', 'UPPER', 'LOWER', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER']);
    expect(seats[0].price).toBe(2400);
  });
});

describe('coachCount', () => {
  it('rounds up to whole coaches', () => {
    expect(coachCount('3A', 64)).toBe(1);
    expect(coachCount('3A', 65)).toBe(2);
  });
});
