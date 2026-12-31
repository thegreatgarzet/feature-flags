import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { requireCronSecret } from './routes.js';

/** Faz um pedido a uma rota protegida e devolve o código da resposta. */
async function statusWith(secret: string | undefined, authorization?: string) {
  const app = express();
  app.get('/', requireCronSecret(secret), (_req, res) => {
    res.json({ ok: true });
  });
  const req = request(app).get('/');
  if (authorization) req.set('Authorization', authorization);
  return (await req).status;
}

describe('requireCronSecret', () => {
  it('deixa passar com o segredo certo', async () => {
    expect(await statusWith('abc', 'Bearer abc')).toBe(200);
  });

  it('responde 401 com o segredo errado ou sem ele', async () => {
    expect(await statusWith('abc', 'Bearer outro')).toBe(401);
    expect(await statusWith('abc')).toBe(401);
  });

  it('barra todo mundo quando o servidor não tem segredo configurado', async () => {
    expect(await statusWith(undefined)).toBe(401);
    expect(await statusWith(undefined, 'Bearer undefined')).toBe(401);
  });
});
