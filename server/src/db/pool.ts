import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL não definida. Copie .env.example para .env e preencha.');
}

/** Conexões reaproveitadas: abrir uma nova a cada consulta seria lento. */
export const pool = new pg.Pool({ connectionString });

// A Vercel pausa a API quando não há pedidos. Isto fecha as conexões paradas antes da pausa.
// Fora da Vercel, não faz nada.
attachDatabasePool(pool);

// O Neon encerra conexões paradas. Sem este aviso tratado, o servidor inteiro cairia.
pool.on('error', (error) => console.error('Conexão ociosa encerrada:', error.message));
