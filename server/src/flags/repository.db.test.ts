import { describe, expect, it } from 'vitest';
import { useTestSchema } from '../db/testSchema.js';
import { createFlag, listChanges, listFlags, updateFlag } from './repository.js';
import { getCipherInfo } from 'crypto';

const getClient = useTestSchema('repository_test');

const INPUT = { key: 'new-checkout', name: 'New checkout', description: 'One-page checkout' };
const START = new Date('2026-06-10T00:00:00Z');
const END = new Date('2026-06-20T00:00:00Z');

/** Como um objeto fica depois de guardado em jsonb: as datas viram texto. */
const asJson = (value: unknown) => JSON.parse(JSON.stringify(value));

const create = (overrides: Partial<typeof INPUT> = {}) =>
  createFlag(getClient(), { ...INPUT, ...overrides }, 'admin');

describe('createFlag', () => {
  it('devolve a flag criada, desligada e com os padrões do banco', async () => {
    expect(await create()).toMatchObject({
      ...INPUT,
      enabled: false,
      rolloutPercent: 100,
      startsAt: null,
      endsAt: null,
      archivedAt: null,
    });
  });

  it('cria flag com autor visitor', async () => {
    const visitorFlag = await createFlag(getClient(), INPUT, 'visitor');

    const changes = await listChanges(getClient(), INPUT.key);

    expect(changes[0]?.actor).toBe('visitor');
  });

  it('registra a criação no histórico', async () => {
    const flag = await create();
    const changes = await listChanges(getClient(), flag.key);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ action: 'created', before: null, actor: 'admin' });
    expect(changes[0]?.after).toEqual(asJson(flag));
  });

  it('trata o texto como dado, nunca como SQL', async () => {
    const name = "'); DROP TABLE flags; --";
    expect(await create({ name })).toMatchObject({ name });
    expect(await listFlags(getClient())).toHaveLength(1);
  });
});

describe('updateFlag', () => {
  it('muda só os campos informados', async () => {
    const before = await create();
    const after = await updateFlag(getClient(), before.key, { rolloutPercent: 20 }, 'admin');
    expect(after).toEqual({ ...before, rolloutPercent: 20, updatedAt: expect.any(Date) });
  });

  it('muda todos os campos editáveis', async () => {
    const { key } = await create();
    const patch = {
      name: 'Checkout v2',
      description: 'Changed',
      enabled: true,
      rolloutPercent: 50,
      startsAt: START,
      endsAt: END,
    };
    expect(await updateFlag(getClient(), key, patch, 'admin')).toMatchObject(patch);
    expect(await listFlags(getClient())).toMatchObject([patch]);
  });

  it('não mexe nas outras flags', async () => {
    await create();
    const other = await create({ key: 'dark-mode', name: 'Dark mode' });
    await updateFlag(getClient(), INPUT.key, { enabled: true }, 'admin');
    const flags = await listFlags(getClient());
    expect(flags.find((flag) => flag.key === 'dark-mode')).toEqual(other);
  });

  it('não registra nada quando o valor enviado é igual ao atual', async () => {
  const before = await create(); // nasce com enabled: false
  const after = await updateFlag(getClient(), before.key, { enabled: false }, 'admin');

  expect(after).toEqual(before);

  const changes = await listChanges(getClient(), before.key);
  expect(changes).toHaveLength(1);
});

  it('consegue limpar uma data com null', async () => {
    const { key } = await create();
    await updateFlag(getClient(), key, { startsAt: START }, 'admin');
    const flag = await updateFlag(getClient(), key, { startsAt: null }, 'admin');
    expect(flag?.startsAt).toBeNull();
  });

  it('atualiza updatedAt', async () => {
    const { key } = await create();
    await getClient().query("UPDATE flags SET updated_at = '2020-01-01T00:00:00Z'");
    const flag = await updateFlag(getClient(), key, { enabled: true }, 'admin');
    expect(flag?.updatedAt.getFullYear()).toBeGreaterThan(2020);
  });

  it('registra o antes, o depois e quem mudou', async () => {
    const before = await create();
    const after = await updateFlag(getClient(), before.key, { enabled: true }, 'visitor');
    const [latest] = await listChanges(getClient(), before.key);
    expect(latest).toMatchObject({ action: 'updated', actor: 'visitor' });
    expect(latest?.before).toEqual(asJson(before));
    expect(latest?.after).toEqual(asJson(after));
  });

  it('registra "archived" ao arquivar, e "updated" ao editar uma já arquivada', async () => {
    const { key } = await create();
    await updateFlag(getClient(), key, { archivedAt: END }, 'admin');
    await updateFlag(getClient(), key, { name: 'Old checkout' }, 'admin');
    const actions = (await listChanges(getClient(), key)).map((change) => change.action);
    expect(actions).toEqual(['updated', 'archived', 'created']);
    expect(await listFlags(getClient())).toEqual([]);
  });

  it('devolve null quando a flag não existe', async () => {
    expect(await updateFlag(getClient(), 'missing', { enabled: true }, 'admin')).toBeNull();
  });
});

describe('listChanges', () => {
  it('traz só o histórico da flag pedida, do mais novo ao mais antigo', async () => {
    await create();
    await create({ key: 'dark-mode', name: 'Dark mode' });
    await updateFlag(getClient(), INPUT.key, { rolloutPercent: 20 }, 'admin');
    await updateFlag(getClient(), INPUT.key, { rolloutPercent: 50 }, 'admin');
    const changes = await listChanges(getClient(), INPUT.key);
    expect(changes.map((change) => change.after.rolloutPercent)).toEqual([50, 20, 100]);
    expect(changes[0]?.createdAt).toBeInstanceOf(Date);
  });
});
