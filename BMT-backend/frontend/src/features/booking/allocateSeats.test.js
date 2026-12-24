import { describe, expect, it } from 'vitest';
import { allocateSeats, isFree } from './allocateSeats';

const seat = (seatNumber, coach, seatType, status = 'AVAILABLE') => ({ seatId: `${coach}-${seatNumber}`, seatNumber, coach, seatType, status });
const adult = (overrides = {}) => ({ age: 30, berthPreference: 'NO_PREF', ...overrides });

describe('allocateSeats', () => {
  it('keeps the whole group in one coach when one has room', () => {
    const seats = [seat(1, 'B1', 'LOWER'), seat(2, 'B1', 'UPPER'), seat(3, 'B2', 'LOWER'), seat(4, 'B2', 'MIDDLE'), seat(5, 'B2', 'UPPER')];
    const result = allocateSeats(seats, [adult(), adult(), adult()]);
    expect(result.map((s) => s.coach)).toEqual(['B2', 'B2', 'B2']);
  });

  it('honours berth preferences before filling the rest in seat order', () => {
    const seats = [seat(1, 'B1', 'LOWER'), seat(2, 'B1', 'MIDDLE'), seat(3, 'B1', 'UPPER'), seat(4, 'B1', 'SIDE_LOWER')];
    const [first, second] = allocateSeats(seats, [adult(), adult({ berthPreference: 'SIDE_LOWER' })]);
    expect(second.seatType).toBe('SIDE_LOWER');
    expect(first.seatNumber).toBe(1);
  });

  it('gives a senior citizen without a preference a lower berth', () => {
    const seats = [seat(1, 'B1', 'UPPER'), seat(2, 'B1', 'MIDDLE'), seat(3, 'B1', 'LOWER')];
    const [young, senior] = allocateSeats(seats, [adult(), adult({ age: 68 })]);
    expect(senior.seatType).toBe('LOWER');
    expect(young.seatType).not.toBe('LOWER');
  });

  it('waitlists passengers when seats run out', () => {
    const result = allocateSeats([seat(1, 'S1', 'LOWER')], [adult(), adult()]);
    expect(result[0].seatNumber).toBe(1);
    expect(result[1]).toBeNull();
  });

  it('waitlists everyone when nothing is free', () => {
    expect(allocateSeats([seat(1, 'S1', 'LOWER', 'BOOKED')], [adult()])).toEqual([null]);
  });

  it('spreads across coaches, fullest first, when no single coach fits', () => {
    const seats = [seat(1, 'A1', 'LOWER'), seat(2, 'A2', 'LOWER'), seat(3, 'A2', 'UPPER')];
    const result = allocateSeats(seats, [adult(), adult(), adult()]);
    expect(result.map((s) => s.coach)).toEqual(['A2', 'A2', 'A1']);
  });
});

describe('isFree', () => {
  it('prefers the journey-segment status over the seat status', () => {
    expect(isFree({ status: 'BOOKED', segmentStatus: 'AVAILABLE' })).toBe(true);
    expect(isFree({ status: 'AVAILABLE', segmentStatus: 'BOOKED' })).toBe(false);
    expect(isFree({ status: 'AVAILABLE' })).toBe(true);
  });
});
