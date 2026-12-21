import { describe, expect, it } from 'vitest';
import { Account88Error } from './account88';

describe('Account88Error', () => {
  it('explains duplicate poll participation without misdirecting to profile recovery', () => {
    expect(new Account88Error(409, 'POLL_ALREADY_SUBMITTED').message).toBe(
      'Você já participou desta enquete. Cada enquete aceita uma participação por dispositivo ou Conta 88.',
    );
  });
});
