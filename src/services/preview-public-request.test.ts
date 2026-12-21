import { describe, expect, it } from 'vitest';
import { publicRequestCredentials } from './preview-public-request';
describe('public Preview transport', () => {
  it('preserves credential-free production requests', () => expect(publicRequestCredentials(false)).toBe('omit'));
  it('allows only same-origin credentials for protected Preview', () => expect(publicRequestCredentials(true)).toBe('same-origin'));
});
