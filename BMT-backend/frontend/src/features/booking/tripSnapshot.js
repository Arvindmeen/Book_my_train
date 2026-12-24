/**
 * booking-service stores station IDs but not names or times. We keep a small snapshot of the
 * journey from the search result, so the ticket can show "NDLS 16:55 → BCT 08:35" right after
 * booking (and after a refresh). Phase 4 replaces this with names resolved server-side.
 */
const key = (bookingId) => `bmt_trip_${bookingId}`;

export function tripSnapshot(train) {
  return {
    from: { code: train.from.code, name: train.from.name },
    to: { code: train.to.code, name: train.to.name },
    departure: train.journey.departure,
    arrival: train.journey.arrival,
    boardDayShift: train.journey.boardDayShift ?? 0,
    arrivalDayShift: train.journey.arrivalDayShift ?? 0,
    duration: train.journey.duration,
  };
}

export const savedTrips = {
  save: (bookingId, trip) => {
    try {
      localStorage.setItem(key(bookingId), JSON.stringify(trip));
    } catch {
      /* storage full or blocked: the ticket just shows less detail */
    }
  },
  get: (bookingId) => {
    try {
      return JSON.parse(localStorage.getItem(key(bookingId)));
    } catch {
      return null;
    }
  },
};
