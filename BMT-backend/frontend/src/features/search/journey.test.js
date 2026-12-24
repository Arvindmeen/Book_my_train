import { describe, expect, it } from 'vitest';
import { describeJourney } from './journey';

const stop = (sequenceNumber, code, arrivalTime, departureTime, distanceFromOrigin) => ({ sequenceNumber, stationCode: code, arrivalTime, departureTime, distanceFromOrigin });
// Mumbai Rajdhani: leaves New Delhi in the evening, crosses midnight before Vadodara.
const route = [stop(1, 'NDLS', null, '16:55', 0), stop(2, 'KOTA', '21:40', '21:50', 465), stop(3, 'BRC', '03:48', '03:58', 993), stop(4, 'BCT', '08:35', null, 1386)];
const train = (from, to) => ({ route, from: { sequenceNumber: from, departure: route[from - 1].departureTime }, to: { sequenceNumber: to, arrival: route[to - 1].arrivalTime } });

describe('describeJourney', () => {
  it('counts the night between the evening departure and next-morning arrival', () => {
    const j = describeJourney(train(1, 4));
    expect(j.duration).toBe(15 * 60 + 40);
    expect(j.arrivalDayShift).toBe(1);
    expect(j.boardDayShift).toBe(0);
    expect(j.stopsBetween).toBe(2);
    expect(j.distance).toBe(1386);
  });

  it('shifts the boarding day for stations reached after midnight', () => {
    const j = describeJourney(train(3, 4));
    expect(j.boardDayShift).toBe(1);
    expect(j.arrivalDayShift).toBe(0);
    expect(j.duration).toBe(4 * 60 + 37);
    expect(j.segment.map((s) => s.stationCode)).toEqual(['BRC', 'BCT']);
  });
});
