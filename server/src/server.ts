import { createApp } from './app.js';
import { pool } from './db/pool.js';

const port = Number(process.env.PORT ?? 3001);
const { ADMIN_PASSWORD_HASH, SESSION_SECRET } = process.env;

if (!ADMIN_PASSWORD_HASH || !SESSION_SECRET) {
  throw new Error('Falta configurar o login. Rode: npm run auth:setup');
}

const auth = { passwordHash: ADMIN_PASSWORD_HASH, secret: SESSION_SECRET };

createApp(pool, auth, process.env.CRON_SECRET).listen(port, (error) => {
  if (error) throw error;
  console.log(`API em http://localhost:${port}/api/flags`);
});
