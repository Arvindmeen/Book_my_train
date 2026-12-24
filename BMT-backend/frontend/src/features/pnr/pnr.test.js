import { describe, expect, it } from 'vitest';
import { cleanPnr, isValidPnr } from './pnr';

describe('PNR input', () => {
  it('keeps only digits, at most ten', () => {
    expect(cleanPnr('PNR 410-293 8475')).toBe('4102938475');
    expect(cleanPnr('41029384751234')).toBe('4102938475');
  });
  it('accepts exactly ten digits', () => {
    expect(isValidPnr('4102938475')).toBe(true);
    expect(isValidPnr('410293847')).toBe(false);
    expect(isValidPnr('41029384a5')).toBe(false);
  });
});
