import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { clearAttempts, getClientId, MAX_ATTEMPTS, registerAttempt } from './loginAttempts.js';
import { verifyPassword } from './password.js';
import { VISITOR_FIELDS } from './permissions.js';
import { endSession, startSession } from './session.js';

export interface AuthConfig {
  /** Gerado por `npm run auth:setup`. */
  passwordHash: string;
  /** Assina as sessões. Quem tiver este valor consegue se passar por admin. */
  secret: string;
}

const loginSchema = z.strictObject({ password: z.string().min(1).max(200) });

export function authRoutes(pool: Pool, auth: AuthConfig): Router {
  const router = Router();

  // A tela usa esta resposta para saber o que travar.
  router.get('/session', (_req, res) => {
    res.json({ role: res.locals.role, visitorFields: VISITOR_FIELDS });
  });

  router.post('/session', async (req, res) => {
    const parsedLogin = loginSchema.parse(req.body);

    const client = getClientId(req.ip, auth.secret);
    const attempts = await registerAttempt(pool, client, new Date());
    if (attempts > MAX_ATTEMPTS) {
      res.status(429).json({ error: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
      return;
    }

    const passCheckResult = await verifyPassword(parsedLogin.password, auth.passwordHash);
    if (!passCheckResult) {
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    } else {
      await clearAttempts(pool, client);
      startSession(res, auth.secret);
      res.json({ role: 'admin' });
    }
  });

  router.delete('/session', (_req, res) => {
    endSession(res);
    res.status(204).end(); // 204: deu certo e não há nada para devolver
  });

  return router;
}
