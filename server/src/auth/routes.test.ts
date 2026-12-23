import type { Pool } from 'pg';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { hashPassword } from './password.js';
import { TEST_AUTH } from './testAuth.js';

const PASSWORD = 'only-for-tests';
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  // O login não usa o banco, então um pool vazio basta.
  const auth = { ...TEST_AUTH, passwordHash: await hashPassword(PASSWORD) };
  app = createApp({} as Pool, auth);
});

const login = (body: object) => request(app).post('/api/session').send(body);

describe('sessão pela API', () => {
  it('sem login, a pessoa é visitante e recebe a lista do que pode mudar', async () => {
    const res = await request(app).get('/api/session');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      role: 'visitor',
      visitorFields: ['enabled', 'rolloutPercent', 'startsAt', 'endsAt'],
    });
  });

  it('com a senha certa, vira admin nos pedidos seguintes, até sair', async () => {
    const browser = request.agent(app); // guarda os cookies, como um navegador
    const res = await browser.post('/api/session').send({ password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ role: 'admin' });
    expect((await browser.get('/api/session')).body.role).toBe('admin');

    expect((await browser.delete('/api/session')).status).toBe(204);
    expect((await browser.get('/api/session')).body.role).toBe('visitor');
  });

  it('protege o cookie contra leitura por JavaScript e envio por outros sites', async () => {
    const res = await login({ password: PASSWORD });
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly.*SameSite=Strict/);
  });

  it('com a senha errada, responde 401 e não cria sessão', async () => {
    const res = await login({ password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Senha incorreta.' });
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('sem senha, responde 400', async () => {
    expect((await login({})).status).toBe(400);
  });
});
