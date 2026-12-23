import { Router } from 'express';
import { z } from 'zod';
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

export function authRoutes(auth: AuthConfig): Router {
  const router = Router();

  // A tela usa esta resposta para saber o que travar.
  router.get('/session', (_req, res) => {
    res.json({ role: res.locals.role, visitorFields: VISITOR_FIELDS });
  });

  router.post('/session', async (req, res) => {
    const parsedLogin = loginSchema.parse(req.body);

    const passCheckResult = await verifyPassword(parsedLogin.password, auth.passwordHash);
    if (!passCheckResult) {
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    } else {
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
