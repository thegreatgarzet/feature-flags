import type { Pool } from 'pg';
import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import * as loginAttempts from './loginAttempts.js';
import { hashPassword } from './password.js';
import { TEST_AUTH } from './testAuth.js';

// Troca o que usa o banco. O SQL do limite é testado em loginAttempts.db.test.ts.
vi.mock('./loginAttempts.js', async (importOriginal) => ({
  ...(await importOriginal<typeof loginAttempts>()),
  registerAttempt: vi.fn(),
  clearAttempts: vi.fn(),
}));

const PASSWORD = 'only-for-tests';
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  // Nada aqui chega ao banco, então um pool vazio basta.
  const auth = { ...TEST_AUTH, passwordHash: await hashPassword(PASSWORD) };
  app = createApp({} as Pool, auth);
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(loginAttempts.registerAttempt).mockResolvedValue(1);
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

describe('limite de tentativas de login', () => {
  const { MAX_ATTEMPTS } = loginAttempts;

  it('na última tentativa permitida, ainda confere a senha', async () => {
    vi.mocked(loginAttempts.registerAttempt).mockResolvedValue(MAX_ATTEMPTS);
    expect((await login({ password: PASSWORD })).status).toBe(200);
    expect(loginAttempts.registerAttempt).toHaveBeenCalledTimes(1);
  });

  it('acima do limite, responde 429 até com a senha certa', async () => {
    vi.mocked(loginAttempts.registerAttempt).mockResolvedValue(MAX_ATTEMPTS + 1);
    const res = await login({ password: PASSWORD });
    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(/Muitas tentativas/);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('zera a contagem só quando a senha está certa', async () => {
    await login({ password: 'wrong' });
    expect(loginAttempts.clearAttempts).not.toHaveBeenCalled();
    await login({ password: PASSWORD });
    expect(loginAttempts.clearAttempts).toHaveBeenCalledTimes(1);
  });
});
