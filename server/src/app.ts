import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';
import type { Pool } from 'pg';
import { loadRole } from './auth/middleware.js';
import { type AuthConfig, authRoutes } from './auth/routes.js';
import { demoRoutes } from './demo/routes.js';
import { flagRoutes } from './flags/routes.js';
import { errorHandler } from './http/errorHandler.js';

/** Monta a API sem abrir porta. Recebe o pool para os testes poderem usar outro. */
export function createApp(pool: Pool, auth: AuthConfig, cronSecret?: string): Express {
  const app = express();
  app.disable('x-powered-by');

  // A ordem importa: cada requisição passa por estas linhas de cima para baixo.
  app.use(express.json()); // transforma o corpo JSON em req.body
  app.use(cookieParser()); // transforma os cookies em req.cookies
  app.use(loadRole(auth.secret)); // descobre se é visitante ou admin
  app.use('/api', authRoutes(pool, auth));
  app.use('/api', flagRoutes(pool));
  app.use('/api', demoRoutes(pool, cronSecret));
  app.use((_req, res) => {
    res.status(404).json({ error: 'Rota não encontrada.' });
  });
  app.use(errorHandler); // por último: recebe os erros de todas as rotas

  return app;
}
