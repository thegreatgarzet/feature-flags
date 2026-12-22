import type { PoolClient } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { loadMigrations } from './migrations.js';
import { pool } from './pool.js';

/**
 * Cria as tabelas em um schema temporário, dentro de uma transação desfeita no final:
 * nada fica gravado no banco. Cada arquivo de teste usa um nome de schema próprio.
 */
export function useTestSchema(schema: string): () => PoolClient {
  let client: PoolClient;

  beforeAll(async () => {
    client = await pool.connect();
    await client.query('BEGIN');
    await client.query(`CREATE SCHEMA ${schema}`);
    await client.query(`SET LOCAL search_path TO ${schema}`);
    for (const { sql } of await loadMigrations()) await client.query(sql);
  });

  // Cada teste começa sem os dados do anterior.
  beforeEach(() => client.query('SAVEPOINT test_start'));
  afterEach(() => client.query('ROLLBACK TO SAVEPOINT test_start'));

  afterAll(async () => {
    await client?.query('ROLLBACK');
    client?.release();
    await pool.end();
  });

  return () => client;
}
