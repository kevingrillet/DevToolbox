import { it, expect } from 'vitest';
import { countdown } from './countdown';
it('affiche les heures, minutes et secondes', () => {
  expect(countdown(0)).toBe('00:00:00');
  expect(countdown(3662)).toBe('01:01:02');
});
