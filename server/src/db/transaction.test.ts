import type { Pool } from 'pg';
import { describe, expect, it } from 'vitest';
import { withTransaction } from './transaction.js';

/** Um pool de mentira, que só anota a ordem do que aconteceu. Dispensa o banco. */
function makeFakePool() {
  const log: string[] = [];
  const client = {
    query: async (sql: string) => {
      log.push(sql.trim().toUpperCase());
    },
    release: () => {
      log.push('release');
    },
  };
  return { log, pool: { connect: async () => client } as unknown as Pool };
}

describe('withTransaction', () => {
  it('confirma quando dá certo e devolve o resultado', async () => {
    const { log, pool } = makeFakePool();
    const result = await withTransaction(pool, async (client) => {
      await client.query('work');
      return 42;
    });
    expect(result).toBe(42);
    expect(log).toEqual(['BEGIN', 'WORK', 'COMMIT', 'release']);
  });

  it('desfaz e repassa o erro quando algo falha', async () => {
    const { log, pool } = makeFakePool();
    const failure = new Error('falhou no meio');
    const result = withTransaction(pool, async () => {
      throw failure;
    });
    await expect(result).rejects.toBe(failure);
    expect(log).toEqual(['BEGIN', 'ROLLBACK', 'release']);
  });
});
