import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { requireAdmin } from './middleware.js';
import type { Role } from './permissions.js';

/** Um app mínimo, com uma rota protegida que anota se foi executada. */
function makeApp(role: Role) {
  const route = vi.fn();
  const app = express();
  app.use((_req, res, next) => {
    res.locals.role = role;
    next();
  });
  app.get('/protected', requireAdmin, (_req, res) => {
    route();
    res.json({ ok: true });
  });
  return { app, route };
}

describe('requireAdmin', () => {
  it('deixa o admin passar', async () => {
    const { app } = makeApp('admin');
    const res = await request(app).get('/protected');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('barra o visitante com 403, sem executar a rota', async () => {
    const { app, route } = makeApp('visitor');
    const res = await request(app).get('/protected');
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: 'Só administradores podem fazer isso.' });
    expect(route).not.toHaveBeenCalled();
  });
});
