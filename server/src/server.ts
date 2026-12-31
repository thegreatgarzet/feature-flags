import { createApp } from './app.js';
import { pool } from './db/pool.js';

const port = Number(process.env.PORT ?? 3001);
const { ADMIN_PASSWORD_HASH, SESSION_SECRET } = process.env;

if (!ADMIN_PASSWORD_HASH || !SESSION_SECRET) {
  throw new Error('Falta configurar o login. Rode: npm run auth:setup');
}

const auth = { passwordHash: ADMIN_PASSWORD_HASH, secret: SESSION_SECRET };

const app = createApp(pool, auth, process.env.CRON_SECRET);

// Na Vercel, os pedidos passam por um proxy, que envia o IP do visitante num cabeçalho.
// Sem isto, req.ip seria o do proxy, e o limite de login valeria para todos juntos.
if (process.env.VERCEL) app.set('trust proxy', 1);

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API em http://localhost:${port}/api/flags`);
});
