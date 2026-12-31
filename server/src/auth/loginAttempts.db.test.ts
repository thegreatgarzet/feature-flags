import { describe, expect, it } from 'vitest';
import { useTestSchema } from '../db/testSchema.js';
import { clearAttempts, deleteOldAttempts, registerAttempt } from './loginAttempts.js';

const getClient = useTestSchema('login_attempts_test');

/** Registra uma tentativa às 12h e tantos minutos. */
const attemptAt = (minutes: number, client = 'ana') =>
  registerAttempt(getClient(), client, new Date(Date.UTC(2026, 5, 10, 12, minutes)));

describe('registerAttempt', () => {
  it('conta as tentativas, incluindo a atual', async () => {
    expect(await attemptAt(0)).toBe(1);
    expect(await attemptAt(1)).toBe(2);
  });

  it('conta cada client separado', async () => {
    await attemptAt(0, 'ana');
    expect(await attemptAt(0, 'bia')).toBe(1);
  });

  it('esquece as tentativas de mais de 15 minutos atrás', async () => {
    await attemptAt(0);
    await attemptAt(10);
    expect(await attemptAt(16)).toBe(2);
  });
});

describe('clearAttempts', () => {
  it('zera só o client informado', async () => {
    await attemptAt(0, 'ana');
    await attemptAt(0, 'bia');
    await clearAttempts(getClient(), 'ana');

    expect(await attemptAt(1, 'ana')).toBe(1);
    expect(await attemptAt(1, 'bia')).toBe(2);
  });
});

describe('deleteOldAttempts', () => {
  it('apaga só o que já não conta', async () => {
    const query = 'INSERT INTO login_attempts (client, created_at) VALUES ($1, $2), ($1, $3)';
    const old = new Date('2026-06-10T11:00:00Z');
    const recent = new Date('2026-06-10T11:50:00Z');
    await getClient().query(query, ['ana', old, recent]);

    await deleteOldAttempts(getClient(), new Date('2026-06-10T12:00:00Z'));
    const { rows } = await getClient().query('SELECT created_at FROM login_attempts');
    expect(rows).toEqual([{ created_at: recent }]);
  });
});
