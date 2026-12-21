import { expect, it } from 'vitest';
import { registrationNumber } from './journey-format';
it('pads the existing number to six digits without truncation or numeric coercion', () => {
  expect(registrationNumber('123')).toBe('000123'); expect(registrationNumber('12345678')).toBe('12345678'); expect(registrationNumber('9007199254740993')).toBe('9007199254740993');
});
