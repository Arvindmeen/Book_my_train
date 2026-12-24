import { describe, expect, it } from 'vitest';
import { toRoutePayload, validateRoute } from './routeStops';

const stop = (stationId, arrivalTime, departureTime, distanceFromOrigin) => ({ stationId, arrivalTime, departureTime, distanceFromOrigin });

describe('validateRoute', () => {
  it('accepts a complete route', () => {
    expect(validateRoute([stop('s1', '', '07:40', ''), stop('s2', '09:10', '09:12', '141'), stop('s3', '13:00', '', '465')])).toEqual({});
  });

  it('flags each problem on its own stop', () => {
    const errors = validateRoute([stop('s1', '', '', ''), stop('s1', '09:10', '09:12', '141'), stop('', '', '', ''), stop('s3', '', '', '100')]);
    expect(errors[0]).toBe('Enter the departure time');
    expect(errors[1]).toBe('This station is already on the route');
    expect(errors[2]).toBe('Choose a station');
    expect(errors[3]).toBe('Enter the arrival time');
  });

  it('requires distances to grow along the route', () => {
    const errors = validateRoute([stop('s1', '', '07:40', ''), stop('s2', '09:10', '09:12', '141'), stop('s3', '13:00', '', '100')]);
    expect(errors).toEqual({ 2: 'Distance must increase along the route' });
  });

  it('needs an origin and a destination', () => {
    expect(validateRoute([stop('s1', '', '07:40', '')]).form).toMatch(/at least an origin and a destination/);
  });
});

describe('toRoutePayload', () => {
  it('numbers stops and drops times that do not apply at the ends', () => {
    expect(toRoutePayload([stop('s1', '07:00', '07:40', '5'), stop('s2', '09:10', '09:12', '141'), stop('s3', '13:00', '13:05', '465')])).toEqual([
      { stationId: 's1', sequenceNumber: 1, arrivalTime: null, departureTime: '07:40', distanceFromOrigin: 0 },
      { stationId: 's2', sequenceNumber: 2, arrivalTime: '09:10', departureTime: '09:12', distanceFromOrigin: 141 },
      { stationId: 's3', sequenceNumber: 3, arrivalTime: '13:00', departureTime: null, distanceFromOrigin: 465 },
    ]);
  });
});
