import { describe, expect, it } from 'vitest';
import { useTestSchema } from '../db/testSchema.js';
import { createFlag, listChanges, listFlags, updateFlag } from '../flags/repository.js';
import { getExamples } from './examples.js';
import { resetDemo } from './resetDemo.js';

const getClient = useTestSchema('reset_demo_test');
const NOW = new Date('2026-06-10T12:00:00Z');
const expected = getExamples(NOW).map(({ flag, patch }) => ({ ...flag, ...patch }));
const byKey = (a: { key: string }, b: { key: string }) => a.key.localeCompare(b.key);

const listByKey = async () => (await listFlags(getClient())).sort(byKey);

describe('resetDemo', () => {
  it('cria os exemplos em um banco vazio', async () => {
    await resetDemo(getClient(), NOW);
    expect(await listByKey()).toMatchObject(expected.sort(byKey));
  });

  it('desfaz o que os visitantes mudaram e apaga as outras flags', async () => {
    await resetDemo(getClient(), NOW);
    await updateFlag(getClient(), 'dark-mode', { enabled: true }, 'visitor');
    await createFlag(getClient(), { key: 'other', name: 'Other', description: '' }, 'admin');

    await resetDemo(getClient(), NOW);
    expect(await listByKey()).toMatchObject(expected.sort(byKey));
  });

  it('recomeça o histórico, com o sistema como autor', async () => {
    await resetDemo(getClient(), NOW);
    await updateFlag(getClient(), 'new-checkout', { rolloutPercent: 10 }, 'visitor');

    await resetDemo(getClient(), NOW);
    const changes = await listChanges(getClient(), 'new-checkout');
    expect(changes.map(({ action, actor }) => [action, actor])).toEqual([
      ['updated', 'system'],
      ['created', 'system'],
    ]);
  });
});
