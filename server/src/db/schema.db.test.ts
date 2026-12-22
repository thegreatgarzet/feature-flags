import type { PoolClient } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadMigrations } from './migrations.js';
import { pool } from './pool.js';

// Tudo roda em uma transação desfeita no final: nada fica gravado no banco.
const SCHEMA = 'schema_test';
let client: PoolClient;

// Códigos de erro do PostgreSQL.
const NOT_NULL = { code: '23502' };
const FOREIGN_KEY = { code: '23503' };
const UNIQUE = { code: '23505' };
const CHECK = { code: '23514' };

beforeAll(async () => {
  client = await pool.connect();
  await client.query('BEGIN');
  await client.query(`CREATE SCHEMA ${SCHEMA}`);
  await client.query(`SET LOCAL search_path TO ${SCHEMA}`);
  for (const { sql } of await loadMigrations()) await client.query(sql);
});

beforeEach(() => client.query('SAVEPOINT test_start'));
afterEach(() => client.query('ROLLBACK TO SAVEPOINT test_start'));

afterAll(async () => {
  await client?.query('ROLLBACK');
  client?.release();
  await pool.end();
});

/** Insere uma linha usando só os campos informados; o resto fica com o padrão do banco. */
async function insert(table: 'flags' | 'flag_changes', values: Record<string, unknown>) {
  const columns = Object.keys(values);
  const params = columns.map((_, i) => `$${i + 1}`);
  const { rows } = await client.query(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${params.join(', ')}) RETURNING *`,
    Object.values(values),
  );
  return rows[0];
}

const insertFlag = (values: Record<string, unknown> = {}) =>
  insert('flags', { key: 'new-checkout', name: 'New checkout', ...values });

describe('flags', () => {
  it('preenche os padrões', async () => {
    const flag = await insertFlag();
    expect(flag.id).toBeDefined();
    expect(flag).toMatchObject({
      description: '',
      enabled: false,
      rollout_percent: 100,
      starts_at: null,
      ends_at: null,
      archived_at: null,
    });
    expect(flag.created_at).toBeInstanceOf(Date);
    expect(flag.updated_at).toBeInstanceOf(Date);
  });

  it('exige key e name', async () => {
    await expect(insertFlag({ key: null })).rejects.toMatchObject(NOT_NULL);
    await client.query('ROLLBACK TO SAVEPOINT test_start');
    await expect(insertFlag({ name: null })).rejects.toMatchObject(NOT_NULL);
  });

  it('não aceita key repetida', async () => {
    await insertFlag();
    await expect(insertFlag()).rejects.toMatchObject(UNIQUE);
  });

  it.each(['', 'New-Checkout', 'new checkout', 'new_checkout', 'promoção'])(
    'não aceita a key "%s"',
    async (key) => {
      await expect(insertFlag({ key })).rejects.toMatchObject(CHECK);
    },
  );

  it.each([-1, 101])('não aceita rollout_percent = %i', async (rollout_percent) => {
    await expect(insertFlag({ rollout_percent })).rejects.toMatchObject(CHECK);
  });

  it.each([0, 100])('aceita rollout_percent = %i', async (rollout_percent) => {
    expect(await insertFlag({ rollout_percent })).toMatchObject({ rollout_percent });
  });

  it.each([
    ['antes do início', '2026-06-01T00:00:00Z'],
    ['igual ao início', '2026-06-10T00:00:00Z'],
  ])('não aceita fim %s', async (_, ends_at) => {
    const starts_at = '2026-06-10T00:00:00Z';
    await expect(insertFlag({ starts_at, ends_at })).rejects.toMatchObject(CHECK);
  });

  it('aceita só o início ou só o fim', async () => {
    const date = '2026-06-10T00:00:00Z';
    await insertFlag({ key: 'only-start', starts_at: date });
    await insertFlag({ key: 'only-end', ends_at: date });
  });
});

describe('flag_changes', () => {
  const change = { action: 'created', after: { enabled: false }, actor: 'admin' };

  it('guarda uma mudança, com "before" vazio na criação', async () => {
    const flag = await insertFlag();
    const saved = await insert('flag_changes', { ...change, flag_id: flag.id });
    expect(saved).toMatchObject({ before: null, after: { enabled: false }, actor: 'admin' });
    expect(saved.created_at).toBeInstanceOf(Date);
  });

  it('não aceita ação desconhecida', async () => {
    const flag = await insertFlag();
    const wrong = insert('flag_changes', { ...change, flag_id: flag.id, action: 'exploded' });
    await expect(wrong).rejects.toMatchObject(CHECK);
  });

  it('exige uma flag', async () => {
    await expect(insert('flag_changes', change)).rejects.toMatchObject(NOT_NULL);
  });

  it('não deixa apagar uma flag que tem histórico', async () => {
    const flag = await insertFlag();
    await insert('flag_changes', { ...change, flag_id: flag.id });
    const removal = client.query('DELETE FROM flags WHERE id = $1', [flag.id]);
    await expect(removal).rejects.toMatchObject(FOREIGN_KEY);
  });

  it('tem um índice que começa por flag_id', async () => {
    const { rows } = await client.query<{ indexdef: string }>(
      `SELECT indexdef FROM pg_indexes WHERE schemaname = $1 AND tablename = 'flag_changes'`,
      [SCHEMA],
    );
    expect(rows.some((row) => row.indexdef.includes('(flag_id'))).toBe(true);
  });
});

it('todas as datas guardam o instante com fuso (timestamptz)', async () => {
  const { rows } = await client.query<{ column_name: string; data_type: string }>(
    `SELECT column_name, data_type FROM information_schema.columns
     WHERE table_schema = $1 AND column_name LIKE '%\\_at'`,
    [SCHEMA],
  );
  expect(rows).toHaveLength(6);
  for (const row of rows) expect(row.data_type).toBe('timestamp with time zone');
});
