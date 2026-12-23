import type { Pool, PoolClient } from 'pg';
import type { Flag, FlagChange, FlagPatch, NewFlag } from './types.js';

/** Colunas com o nome usado no TypeScript. Serve para SELECT e para RETURNING. */
const FLAG_COLUMNS = `
  id, key, name, description, enabled,
  rollout_percent AS "rolloutPercent",
  starts_at AS "startsAt",
  ends_at AS "endsAt",
  archived_at AS "archivedAt",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

/** Modelo pronto: as flags não arquivadas, em ordem de nome. */
export async function listFlags(db: Pool | PoolClient): Promise<Flag[]> {
  const { rows } = await db.query<Flag>(
    `SELECT ${FLAG_COLUMNS} FROM flags WHERE archived_at IS NULL ORDER BY name`,
  );
  return rows;
}

/** Cria a flag e registra no histórico. Chame dentro de withTransaction. */
export async function createFlag(client: PoolClient, input: NewFlag, actor: string): Promise<Flag> {
  const { rows } = await client.query<Flag>(
    `INSERT INTO flags (key, name, description)
     VALUES ($1, $2, $3)
     RETURNING ${FLAG_COLUMNS}`,
    [input.key, input.name, input.description],
  );

  const flag = rows[0]!;

  await client.query(
    `INSERT INTO flag_changes (flag_id, action, before, after, actor)
     VALUES ($1, $2, $3, $4, $5)`,
    [flag.id, 'created', null, flag, actor],
  );

  return flag;
}

/**
 * Altera só os campos de `patch` e registra no histórico.
 * Devolve null se a flag não existir. Chame dentro de withTransaction.
 */
export async function updateFlag(
  client: PoolClient,
  key: string,
  patch: FlagPatch,
  actor: string,
): Promise<Flag | null> {
  const { rows } = await client.query<Flag>(
    `SELECT ${FLAG_COLUMNS} FROM flags WHERE key = $1 FOR UPDATE`,
    [key],
  );
  const before = rows[0];
  if (!before) return null;
  const next = { ...before, ...patch };

  if(JSON.stringify(before) === JSON.stringify(next)){
    return before;
  }

  const updated = await client.query<Flag>(
    `UPDATE flags
     SET name = $2, description = $3, enabled = $4, rollout_percent = $5,
         starts_at = $6, ends_at = $7, archived_at = $8, updated_at = now()
     WHERE id = $1
     RETURNING ${FLAG_COLUMNS}`,
    [
      before.id,
      next.name,
      next.description,
      next.enabled,
      next.rolloutPercent,
      next.startsAt,
      next.endsAt,
      next.archivedAt,
    ],
  );

  const after = updated.rows[0]!;

  const action = before.archivedAt === null && after.archivedAt !== null ? 'archived' : 'updated';

  await client.query(
    `INSERT INTO flag_changes (flag_id, action, before, after, actor)
     VALUES ($1, $2, $3, $4, $5)`,
    [before.id, action, before, after, actor],
  );

  return after;
}

/** Histórico de uma flag, do mais novo ao mais antigo. */
export async function listChanges(db: Pool | PoolClient, key: string): Promise<FlagChange[]> {
  const { rows } = await db.query<FlagChange>(
    `SELECT fc.id, fc.created_at AS "createdAt", fc.action, fc.before, fc.after, fc.actor
     FROM flag_changes fc
     JOIN flags f ON f.id = fc.flag_id
     WHERE f.key = $1
     ORDER BY fc.created_at DESC, fc.id DESC`,
    [key],
  );

  return rows;
}
