import { createHmac } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';

/** Tentativas permitidas a cada 15 minutos. */
export const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const windowStart = (now: Date) => new Date(now.getTime() - WINDOW_MS);

/** Um resumo do IP: basta para reconhecer quem tentou, sem guardar o endereço da pessoa. */
export const getClientId = (ip: string | undefined, secret: string) =>
  createHmac('sha256', secret)
    .update(ip ?? 'unknown')
    .digest('hex');

/**
 * Anota mais uma tentativa e devolve quantas este client fez nos últimos 15 minutos,
 * contando com esta.
 */
export async function registerAttempt(
  db: Pool | PoolClient,
  client: string,
  now: Date,
): Promise<number> {
  await db.query('INSERT INTO login_attempts (client, created_at) VALUES ($1, $2)', [client, now]);

  const { rows } = await db.query<{ total: number }>(
    'SELECT count(*)::int AS total FROM login_attempts WHERE client = $1 AND created_at > $2',
    [client, windowStart(now)],
  );

  return rows[0]!.total;
}

/** Zera a contagem deste client. Usada quando ele acerta a senha. */
export async function clearAttempts(db: Pool | PoolClient, client: string): Promise<void> {
  await db.query('DELETE FROM login_attempts WHERE client = $1', [client]);
}

/** Faxina diária: apaga o que já não conta para o limite. */
export async function deleteOldAttempts(db: Pool | PoolClient, now: Date): Promise<void> {
  await db.query('DELETE FROM login_attempts WHERE created_at <= $1', [windowStart(now)]);
}
