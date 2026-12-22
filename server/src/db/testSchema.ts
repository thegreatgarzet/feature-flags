import type { Pool, PoolClient } from 'pg';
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

const AS_SAVEPOINT: Record<string, string> = {
  BEGIN: 'SAVEPOINT request',
  COMMIT: 'RELEASE SAVEPOINT request',
  ROLLBACK: 'ROLLBACK TO SAVEPOINT request',
};

/**
 * Um pool para testar a API sem gravar nada: usa sempre a conexão do teste e troca as
 * transações por savepoints, porque a transação de fora precisa ser desfeita no final.
 */
export function makeTestPool(getClient: () => PoolClient): Pool {
  const query = (sql: string, params?: unknown[]) => getClient().query(sql, params);
  const client = {
    query: (sql: string, params?: unknown[]) =>
      query(AS_SAVEPOINT[sql.trim().toUpperCase()] ?? sql, params),
    release: () => {},
  };
  return { query, connect: async () => client } as unknown as Pool;
}
