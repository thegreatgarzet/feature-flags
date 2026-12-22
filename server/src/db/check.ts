import { pool } from './pool.js';

// Confere se a conexão funciona, sem mostrar o endereço nem a senha.
try {
  const { rows } = await pool.query<{ db: string; version: string }>(
    "SELECT current_database() AS db, current_setting('server_version') AS version",
  );
  console.log(`Conectado ao banco "${rows[0]?.db}" (PostgreSQL ${rows[0]?.version}).`);
} catch (error) {
  console.error('Falha ao conectar:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
