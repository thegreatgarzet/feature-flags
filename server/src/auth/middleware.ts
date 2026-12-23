import type { RequestHandler } from 'express';
import type { Role } from './permissions.js';
import { isValidSessionToken, SESSION_COOKIE } from './session.js';

// Ensina ao TypeScript que res.locals.role existe em todas as rotas.
declare global {
  namespace Express {
    interface Locals {
      role: Role;
    }
  }
}

/** Modelo pronto. Roda antes de todas as rotas e anota quem está pedindo em res.locals.role. */
export function loadRole(secret: string): RequestHandler {
  return (req, res, next) => {
    const isAdmin = isValidSessionToken(req.cookies?.[SESSION_COOKIE], secret, new Date());
    res.locals.role = isAdmin ? 'admin' : 'visitor';
    next(); // passa para a próxima função da fila
  };
}

/** Barra quem não é admin. Vai entre o endereço e a função da rota. */
export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.role !== 'admin') {
    res.status(403).json({ error: 'Só administradores podem fazer isso.' });
  } else {
    next();
  }
};
