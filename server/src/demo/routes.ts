import { type RequestHandler, Router } from 'express';
import type { Pool } from 'pg';
import { deleteOldAttempts } from '../auth/loginAttempts.js';
import { withTransaction } from '../db/transaction.js';
import { resetDemo } from './resetDemo.js';

/**
 * Só deixa passar quem envia o segredo no cabeçalho Authorization: "Bearer <segredo>".
 * É assim que a Vercel se identifica ao chamar a rota todo dia.
 */
export function requireCronSecret(secret: string | undefined): RequestHandler {
  return (req, res, next) => {
    // Sem segredo configurado, ninguém passa: senão "Bearer undefined" seria aceito.
    if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
      res.status(401).json({ error: 'Não autorizado.' });
      return;
    }
    next();
  };
}

export function demoRoutes(pool: Pool, cronSecret: string | undefined): Router {
  const router = Router();

  // É GET porque o agendador da Vercel só faz pedidos GET.
  router.get('/cron/reset', requireCronSecret(cronSecret), async (_req, res) => {
    const now = new Date();
    await withTransaction(pool, (client) => resetDemo(client, now));
    await deleteOldAttempts(pool, now);
    res.json({ ok: true });
  });

  return router;
}
