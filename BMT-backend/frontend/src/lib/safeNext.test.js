import { describe, expect, it } from 'vitest';
import { safeNext } from './safeNext';

describe('safeNext', () => {
  it('allows same-site paths', () => {
    expect(safeNext('/trips/abc?tab=past')).toBe('/trips/abc?tab=past');
  });
  it.each(['//evil.example', 'https://evil.example', 'javascript:alert(1)', '', null, undefined])(
    'rejects %s (open redirect)',
    (value) => expect(safeNext(value)).toBe('/'),
  );
  it('uses the given fallback', () => {
    expect(safeNext('//x', '/account')).toBe('/account');
  });
});
