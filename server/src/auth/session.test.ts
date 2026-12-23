import { describe, expect, it } from 'vitest';
import { createSessionToken, isValidSessionToken } from './session.js';

const NOW = new Date('2026-06-15T12:00:00Z');
const hoursLater = (hours: number) => new Date(NOW.getTime() + hours * 60 * 60 * 1000);

describe('sessão', () => {
  const token = createSessionToken('secret', NOW);

  it('vale por 8 horas', () => {
    expect(isValidSessionToken(token, 'secret', hoursLater(7.9))).toBe(true);
    expect(isValidSessionToken(token, 'secret', hoursLater(8))).toBe(false);
  });

  it('recusa quem muda a validade para durar mais', () => {
    const [, signature] = token.split('.');
    const forged = `${hoursLater(999).getTime()}.${signature}`;
    expect(isValidSessionToken(forged, 'secret', NOW)).toBe(false);
  });

  it('recusa um token assinado com outro segredo', () => {
    expect(isValidSessionToken(createSessionToken('other', NOW), 'secret', NOW)).toBe(false);
  });

  it.each([undefined, '', 'abc', '9999999999999.', { a: 1 }])('recusa %j', (value) => {
    expect(isValidSessionToken(value, 'secret', NOW)).toBe(false);
  });
});
