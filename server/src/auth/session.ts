import { createHmac, timingSafeEqual } from 'node:crypto';
import type { CookieOptions, Response } from 'express';

export const SESSION_COOKIE = 'session';
const DURATION_MS = 8 * 60 * 60 * 1000; // 8 horas

const cookieOptions: CookieOptions = {
  httpOnly: true, // o JavaScript da página não consegue ler
  sameSite: 'strict', // o navegador não envia em pedidos vindos de outros sites
  secure: Boolean(process.env.VERCEL), // no ar, só por HTTPS; no seu computador é HTTP
};

const sign = (text: string, secret: string) => createHmac('sha256', secret).update(text).digest();

/**
 * O token é "validade.assinatura". Qualquer um pode ler a validade, mas só quem tem o
 * segredo consegue assinar: se alguém mudar a data, a assinatura deixa de bater.
 */
export function createSessionToken(secret: string, now: Date): string {
  const expiresAt = String(now.getTime() + DURATION_MS);
  return `${expiresAt}.${sign(expiresAt, secret).toString('hex')}`;
}

export function isValidSessionToken(token: unknown, secret: string, now: Date): boolean {
  if (typeof token !== 'string') return false;
  const [expiresAt = '', signature = ''] = token.split('.');
  const actual = Buffer.from(signature, 'hex');
  const expected = sign(expiresAt, secret);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  return now.getTime() < Number(expiresAt);
}

/** Faz o navegador guardar a sessão. */
export function startSession(res: Response, secret: string): void {
  const token = createSessionToken(secret, new Date());
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: DURATION_MS });
}

/** Faz o navegador esquecer a sessão. */
export function endSession(res: Response): void {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
}
