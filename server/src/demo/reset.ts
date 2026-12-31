import { pool } from '../db/pool.js';
import { withTransaction } from '../db/transaction.js';
import { resetDemo } from './resetDemo.js';

// Restaura os exemplos no banco do .env. Apaga todas as flags que existirem nele.
try {
  await withTransaction(pool, (client) => resetDemo(client, new Date()));
  console.log('Exemplos restaurados.');
} catch (error) {
  console.error('Falha ao restaurar:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
