/**
 * Turns "3A: 64 seats at ₹2,015" style rows into the seat list admin-service expects:
 * [{ seatNumber, seatType, price, travelClass, coach }].
 *
 * Seat numbers run across the whole train. Coaches are filled in order (B1, B2, …) using the
 * usual coach size per class, and berths follow the class's real layout pattern.
 */
const CLASS_LAYOUT = {
  '1A': { prefix: 'H', coachSize: 24, berths: ['LOWER', 'UPPER'] },
  '2A': { prefix: 'A', coachSize: 48, berths: ['LOWER', 'UPPER', 'LOWER', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'] },
  '3A': { prefix: 'B', coachSize: 64, berths: ['LOWER', 'MIDDLE', 'UPPER', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'] },
  SL: { prefix: 'S', coachSize: 72, berths: ['LOWER', 'MIDDLE', 'UPPER', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'] },
  // Chair classes have no berths; the schema needs a seat type, so they are all stored as LOWER.
  EC: { prefix: 'E', coachSize: 56, berths: ['LOWER'] },
  CC: { prefix: 'C', coachSize: 78, berths: ['LOWER'] },
  '2S': { prefix: 'D', coachSize: 100, berths: ['LOWER'] },
};

export const SEAT_CLASSES = Object.keys(CLASS_LAYOUT);
export const MAX_SEATS_PER_CLASS = 500;

export function buildSeats(classes) {
  const seats = [];
  for (const { travelClass, seats: count, fare } of classes) {
    const layout = CLASS_LAYOUT[travelClass];
    for (let i = 0; i < count; i++) {
      seats.push({
        seatNumber: seats.length + 1,
        seatType: layout.berths[i % layout.berths.length],
        price: Number(fare),
        travelClass,
        coach: `${layout.prefix}${Math.floor(i / layout.coachSize) + 1}`,
      });
    }
  }
  return seats;
}

export const coachCount = (travelClass, count) => Math.ceil(count / CLASS_LAYOUT[travelClass].coachSize);
