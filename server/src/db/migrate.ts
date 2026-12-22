import { loadMigrations } from './migrations.js';
import { pool } from './pool.js';

// Aplica as migrations que ainda não rodaram neste banco.
const client = await pool.connect();
try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  const { rows } = await client.query<{ name: string }>('SELECT name FROM schema_migrations');
  const applied = new Set(rows.map((row) => row.name));
  const pending = (await loadMigrations()).filter((migration) => !applied.has(migration.name));

  for (const { name, sql } of pending) {
    // Evita marcar como aplicada uma migration que ainda está em branco.
    if (sql.includes('TODO')) {
      throw new Error(`${name} ainda tem TODO. Termine e apague os comentários antes de aplicar.`);
    }
    // Ou a migration entra inteira, ou nada dela entra.
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
    console.log(`Aplicada: ${name}`);
  }
  if (pending.length === 0) console.log('Nada novo para aplicar.');
} catch (error) {
  console.error('Falha na migration:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
