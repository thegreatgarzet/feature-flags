import type { PoolClient } from 'pg';
import { createFlag, updateFlag } from '../flags/repository.js';
import { getExamples } from './examples.js';

/** Quem aparece no histórico como autor da restauração. */
const ACTOR = 'system';

/**
 * Apaga todas as flags e o histórico, e cria os exemplos de novo.
 * Chame dentro de withTransaction: a loja nunca pode ficar sem flags no meio do caminho.
 */
export async function resetDemo(client: PoolClient, now: Date): Promise<void> {
  await client.query('DELETE FROM flag_changes');
  await client.query('DELETE FROM flags');

  for (const { flag, patch } of getExamples(now)) {
    await createFlag(client, flag, ACTOR);
    await updateFlag(client, flag.key, patch, ACTOR);
  }
}
