import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { adminCookie, TEST_AUTH } from '../auth/testAuth.js';
import { makeTestPool, useTestSchema } from '../db/testSchema.js';
import { createFlag, updateFlag } from './repository.js';
import type { NewFlag } from './types.js';

const getClient = useTestSchema('routes_test');
const app = createApp(makeTestPool(getClient), TEST_AUTH);

/** Faz pedidos com a sessão de admin. Já request(app) faz pedidos como visitante. */
const admin = request.agent(app).set('Cookie', adminCookie());

const INPUT: NewFlag = { key: 'new-checkout', name: 'New checkout', description: 'One page' };

/** Cria direto no banco, para os testes das outras rotas não dependerem do POST. */
const seed = (overrides: Partial<NewFlag> = {}) =>
  createFlag(getClient(), { ...INPUT, ...overrides }, 'admin');

afterEach(() => vi.restoreAllMocks());

describe('GET /api/flags', () => {
  it('lista as flags', async () => {
    await seed();
    const res = await request(app).get('/api/flags');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject([INPUT]);
  });
});

describe('POST /api/flags', () => {
  it('cria e responde 201 com a flag', async () => {
    const res = await admin.post('/api/flags').send(INPUT);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ ...INPUT, enabled: false, rolloutPercent: 100 });
    expect((await request(app).get('/api/flags')).body).toHaveLength(1);
  });

  it.each([
    ['sem key', { name: 'New checkout' }],
    ['com key em formato errado', { ...INPUT, key: 'New Checkout' }],
    ['com nome em branco', { ...INPUT, name: '   ' }],
    ['com campo desconhecido', { ...INPUT, id: 99 }],
  ])('responde 400 %s', async (_, body) => {
    const res = await admin.post('/api/flags').send(body);
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  it('responde 409 quando a key já existe', async () => {
    await seed();
    const res = await admin.post('/api/flags').send(INPUT);
    expect(res.status).toBe(409);
  });

  it('não cria a flag se o histórico falhar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // Provoca uma falha na segunda gravação, a do histórico.
    await getClient().query('ALTER TABLE flag_changes ALTER COLUMN actor TYPE varchar(1)');
    const res = await admin.post('/api/flags').send(INPUT);
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Erro interno.' });
    const { rows } = await getClient().query('SELECT key FROM flags');
    expect(rows).toEqual([]);
  });
});

describe('PATCH /api/flags/:key', () => {
  it('muda só o que foi enviado', async () => {
    await seed();
    const res = await admin.patch('/api/flags/new-checkout').send({ rolloutPercent: 20 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ ...INPUT, rolloutPercent: 20, enabled: false });
  });

  it('aceita todos os campos editáveis', async () => {
    await seed();
    const patch = {
      name: 'Checkout v2',
      description: '',
      enabled: true,
      rolloutPercent: 0,
      startsAt: '2026-06-10T00:00:00.000Z',
      endsAt: '2026-06-20T00:00:00.000Z',
    };
    const res = await admin.patch('/api/flags/new-checkout').send(patch);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject(patch);
  });

  it('limpa uma data com null', async () => {
    await seed();
    await updateFlag(getClient(), INPUT.key, { startsAt: new Date() }, 'admin');
    const res = await admin.patch('/api/flags/new-checkout').send({ startsAt: null });
    expect(res.status).toBe(200);
    expect(res.body.startsAt).toBeNull();
  });

  it('arquiva, e a flag sai da lista', async () => {
    await seed();
    const res = await admin.patch('/api/flags/new-checkout').send({ archived: true });
    expect(res.status).toBe(200);
    expect(res.body.archivedAt).toEqual(expect.any(String));
    expect((await request(app).get('/api/flags')).body).toEqual([]);
  });

  it.each([
    ['sem nenhum campo', {}],
    ['com rollout acima de 100', { rolloutPercent: 101 }],
    ['com rollout quebrado', { rolloutPercent: 12.5 }],
    ['com data em formato errado', { startsAt: '10/06/2026' }],
    ['ao tentar mudar a key', { key: 'other' }],
    ['ao tentar escolher a data de arquivamento', { archivedAt: '2026-06-10T00:00:00Z' }],
  ])('responde 400 %s', async (_, body) => {
    await seed();
    const res = await admin.patch('/api/flags/new-checkout').send(body);
    expect(res.status).toBe(400);
  });

  it('responde 400 quando o fim vem antes do início já salvo', async () => {
    await seed();
    await updateFlag(getClient(), INPUT.key, { startsAt: new Date('2026-06-10') }, 'admin');
    const res = await admin
      .patch('/api/flags/new-checkout')
      .send({ endsAt: '2026-06-01T00:00:00Z' });
    expect(res.status).toBe(400);
  });

  it('responde 404 quando a flag não existe', async () => {
    const res = await admin.patch('/api/flags/missing').send({ enabled: true });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Flag não encontrada.' });
  });
});

describe('permissões', () => {
  it('visitante não cria flags', async () => {
    const res = await request(app).post('/api/flags').send(INPUT);
    expect(res.status).toBe(403);
    expect((await request(app).get('/api/flags')).body).toEqual([]);
  });

  it('visitante muda os campos liberados, e o histórico registra "visitor"', async () => {
    await seed();
    const patch = { enabled: true, rolloutPercent: 50 };
    const res = await request(app).patch('/api/flags/new-checkout').send(patch);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject(patch);
    const changes = await request(app).get('/api/flags/new-checkout/changes');
    expect(changes.body[0]).toMatchObject({ action: 'updated', actor: 'visitor' });
  });

  it('recusa o pedido inteiro quando há um campo proibido no meio', async () => {
    await seed();
    const res = await request(app)
      .patch('/api/flags/new-checkout')
      .send({ enabled: true, name: 'Other name' });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({
      error: 'Sem permissão para alterar estes campos.',
      fields: ['name'],
    });
    const [flag] = (await request(app).get('/api/flags')).body;
    expect(flag).toMatchObject({ name: INPUT.name, enabled: false });
  });

  it('visitante não arquiva', async () => {
    await seed();
    const res = await request(app).patch('/api/flags/new-checkout').send({ archived: true });
    expect(res.status).toBe(403);
  });

  it('um cookie falso continua sendo visitante', async () => {
    const res = await request(app)
      .post('/api/flags')
      .set('Cookie', 'session=9999999999999.abc')
      .send(INPUT);
    expect(res.status).toBe(403);
  });

  it('o admin fica registrado como autor', async () => {
    await admin.post('/api/flags').send(INPUT);
    const changes = await request(app).get('/api/flags/new-checkout/changes');
    expect(changes.body[0]).toMatchObject({ action: 'created', actor: 'admin' });
  });
});

describe('GET /api/flags/:key/changes', () => {
  it('devolve o histórico, do mais novo ao mais antigo', async () => {
    await seed();
    await updateFlag(getClient(), INPUT.key, { enabled: true }, 'visitor');
    const res = await request(app).get('/api/flags/new-checkout/changes');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject([
      { action: 'updated', actor: 'visitor' },
      { action: 'created', actor: 'admin' },
    ]);
  });

  it('responde 404 quando a flag não existe', async () => {
    const res = await request(app).get('/api/flags/missing/changes');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Flag não encontrada.' });
  });
});

describe('GET /api/evaluate', () => {
  it('diz quais flags estão ativas para o usuário', async () => {
    await seed({ key: 'on' });
    await seed({ key: 'off' });
    await seed({ key: 'future' });
    await updateFlag(getClient(), 'on', { enabled: true }, 'admin');
    const startsAt = new Date('2999-01-01');
    await updateFlag(getClient(), 'future', { enabled: true, startsAt }, 'admin');
    // A data enviada pelo cliente deve ser ignorada.
    const res = await request(app).get('/api/evaluate').query({ userId: 'ana', now: '2999-06-01' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ flags: { on: true, off: false, future: false } });
  });

  it('responde 400 sem userId', async () => {
    const res = await request(app).get('/api/evaluate');
    expect(res.status).toBe(400);
  });
});

describe('erros gerais', () => {
  it('responde 404 em uma rota que não existe', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
  });

  it('responde 400 a um JSON malformado', async () => {
    const res = await admin
      .post('/api/flags')
      .set('Content-Type', 'application/json')
      .send('{ "key": ');
    expect(res.status).toBe(400);
  });
});
