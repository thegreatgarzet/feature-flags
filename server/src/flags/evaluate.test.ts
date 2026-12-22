import { describe, expect, it } from 'vitest';
import { getBucket, isFlagActive } from './evaluate.js';
import type { FlagRules } from './types.js';

const NOW = new Date('2026-06-15T12:00:00Z');
const YESTERDAY = new Date('2026-06-14T12:00:00Z');
const TOMORROW = new Date('2026-06-16T12:00:00Z');

const USERS = Array.from({ length: 10_000 }, (_, i) => `user-${i}`);

/** Flag ativa para todos. Cada teste muda só o campo que quer verificar. */
function makeFlag(overrides: Partial<FlagRules> = {}): FlagRules {
  return {
    key: 'new-checkout',
    enabled: true,
    rolloutPercent: 100,
    startsAt: null,
    endsAt: null,
    archivedAt: null,
    ...overrides,
  };
}

describe('getBucket', () => {
  it('devolve sempre o mesmo número para a mesma flag e usuário', () => {
    expect(getBucket('new-checkout', 'ana')).toBe(getBucket('new-checkout', 'ana'));
  });

  it('devolve um inteiro de 0 a 99', () => {
    for (const user of USERS) {
      const bucket = getBucket('new-checkout', user);
      expect(Number.isInteger(bucket)).toBe(true);
      expect(bucket).toBeGreaterThanOrEqual(0);
      expect(bucket).toBeLessThanOrEqual(99);
    }
  });

  it('sorteia de novo em cada flag, para não escolher sempre as mesmas pessoas', () => {
    const sameBucket = USERS.filter((u) => getBucket('flag-a', u) === getBucket('flag-b', u));
    // Por acaso, cerca de 1% coincide.
    expect(sameBucket.length / USERS.length).toBeLessThan(0.03);
  });
});

describe('isFlagActive', () => {
  it('está ativa quando nenhuma regra impede', () => {
    expect(isFlagActive(makeFlag(), 'ana', NOW)).toBe(true);
  });

  it('está inativa quando desligada', () => {
    expect(isFlagActive(makeFlag({ enabled: false }), 'ana', NOW)).toBe(false);
  });

  it('está inativa quando arquivada, mesmo ligada', () => {
    expect(isFlagActive(makeFlag({ archivedAt: YESTERDAY }), 'ana', NOW)).toBe(false);
  });

  it('já está ativa no instante exato do início', () => {
    expect(isFlagActive(makeFlag({ startsAt: NOW }), 'ana', NOW)).toBe(true);
  });

  it('continua ativa quando o fim é amanhã', () => {
    expect(isFlagActive(makeFlag({ endsAt: TOMORROW }), 'ana', NOW)).toBe(true);
  });

  it('já está inativa no instante exato do fim', () => {
    expect(isFlagActive(makeFlag({ endsAt: NOW }), 'ana', NOW)).toBe(false);
  });

  it('com 0% ninguém recebe, com 100% todos recebem', () => {
    const none = makeFlag({ rolloutPercent: 0 });
    const all = makeFlag({ rolloutPercent: 100 });
    expect(USERS.some((u) => isFlagActive(none, u, NOW))).toBe(false);
    expect(USERS.every((u) => isFlagActive(all, u, NOW))).toBe(true);
  });

  it('com 20%, cerca de 20% dos usuários recebem', () => {
    const flag = makeFlag({ rolloutPercent: 20 });
    const active = USERS.filter((u) => isFlagActive(flag, u, NOW));
    expect(active.length / USERS.length).toBeGreaterThan(0.17);
    expect(active.length / USERS.length).toBeLessThan(0.23);
  });

  it('ao subir de 20% para 50%, quem já tinha a flag continua com ela', () => {
    const at20 = makeFlag({ rolloutPercent: 20 });
    const at50 = makeFlag({ rolloutPercent: 50 });
    const early = USERS.filter((u) => isFlagActive(at20, u, NOW));
    expect(early.length).toBeGreaterThan(0);
    expect(early.every((u) => isFlagActive(at50, u, NOW))).toBe(true);
  });

  it('esta inativa quando o inicio é amanhã', () => {
    expect(isFlagActive(makeFlag({ startsAt: TOMORROW }), 'ana', NOW)).toBe(false);
  });

  it('esta inativa quando arquivada meste instante', () => {
    expect(isFlagActive(makeFlag({ archivedAt: NOW }), 'ana', NOW)).toBe(false);
  });
});
