import type { Pool, PoolClient } from 'pg';

/**
 * Roda `work` dentro de uma transação: ou tudo é gravado, ou nada é.
 * Devolve o que `work` devolver.
 */
export async function withTransaction<T>(
  pool: Pool,
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query(`BEGIN`);
    const result = await work(client);
    await client.query(`COMMIT`);
    return result;
  } catch (error) {
    await client.query(`ROLLBACK`);
    throw error;
  } finally {
    client.release();
  }
}
