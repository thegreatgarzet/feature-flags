import type { AuthConfig } from './routes.js';
import { createSessionToken, SESSION_COOKIE } from './session.js';

/** Configuração só para testes, sem relação com o .env. */
export const TEST_AUTH: AuthConfig = { passwordHash: '', secret: 'only-for-tests' };

/** Um cookie de admin válido, sem precisar passar pelo login. */
export const adminCookie = () =>
  `${SESSION_COOKIE}=${createSessionToken(TEST_AUTH.secret, new Date())}`;
