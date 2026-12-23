import { describe, expect, it } from 'vitest';
import { makeFlag } from '../test/fixtures';
import { changedFields } from './changedFields';

describe('changedFields', () => {
  it('na criação não há antes: devolve uma lista vazia', () => {
    expect(changedFields({ before: null, after: makeFlag() })).toEqual([]);
  });

  it('devolve cada campo que mudou, com o antes e o depois', () => {
    const before = makeFlag({ enabled: true, rolloutPercent: 100 });
    const after = makeFlag({ enabled: false, rolloutPercent: 0 });

    expect(changedFields({ before, after })).toEqual([
      { field: 'enabled', before: true, after: false },
      { field: 'rolloutPercent', before: 100, after: 0 },
    ]);
  });

  it('não mostra o updatedAt, que muda sempre', () => {
    const before = makeFlag();
    const after = makeFlag({ name: 'Tema escuro', updatedAt: '2026-06-02T12:00:00.000Z' });

    expect(changedFields({ before, after }).map(({ field }) => field)).toEqual(['name']);
  });
});
