import pg from 'pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL não definida. Copie .env.example para .env e preencha.');
}

/** Conexões reaproveitadas: abrir uma nova a cada consulta seria lento. */
export const pool = new pg.Pool({ connectionString });
