import { differenceInMinutes, isBefore, startOfDay } from 'date-fns';
import { savedTrips } from './tripSnapshot';

/**
 * The route of a booking for display. Station names/codes come from booking-service;
 * departure/arrival times only exist in the snapshot saved when this browser made the booking.
 */
export function routeOf(booking) {
  const snapshot = savedTrips.get(booking.id) ?? {};
  return {
    ...snapshot,
    from: booking.from ?? snapshot.from ?? null,
    to: booking.to ?? snapshot.to ?? null,
  };
}

const ACTIVE = ['CONFIRMED', 'WAITLISTED', 'CONFIRMING', 'PAYMENT_PENDING', 'SEATS_HELD', 'PENDING'];
const HOLD_MINUTES = 15;

export const travelDay = (booking) => startOfDay(new Date(booking.departureDate));
export const hasDeparted = (booking) => isBefore(travelDay(booking), startOfDay(new Date()));

/**
 * Splits bookings into what a traveller cares about:
 *   upcoming: still to travel, soonest first
 *   past:     travelled or cancelled, most recent first
 * Failed and expired attempts, and long-abandoned payments, are left out: nothing to do with them.
 */
export function groupTrips(bookings, now = new Date()) {
  const upcoming = [];
  const past = [];
  for (const b of bookings) {
    if (b.status === 'FAILED' || b.status === 'EXPIRED') continue;
    if (b.status === 'PAYMENT_PENDING' && differenceInMinutes(now, new Date(b.createdAt)) > HOLD_MINUTES) continue;
    if (ACTIVE.includes(b.status) && !hasDeparted(b)) upcoming.push(b);
    else past.push(b);
  }
  upcoming.sort((a, b) => new Date(a.departureDate) - new Date(b.departureDate));
  past.sort((a, b) => new Date(b.departureDate) - new Date(a.departureDate));
  return { upcoming, past };
}

/** Confirmed, waitlisted and unpaid bookings can be cancelled until the travel day has passed. */
export const canCancel = (booking) =>
  ['CONFIRMED', 'WAITLISTED', 'PAYMENT_PENDING'].includes(booking.status) && !hasDeparted(booking);
