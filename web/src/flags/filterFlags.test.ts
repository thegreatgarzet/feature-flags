import { describe, expect, it } from 'vitest';
import { makeFlag } from '../test/fixtures';
import { filterFlags } from './filterFlags';

const dark = makeFlag({ key: 'dark-mode', name: 'Modo escuro' });
const checkout = makeFlag({ key: 'new-checkout', name: 'Compra rápida' });
const flags = [dark, checkout];

describe('filterFlags', () => {
  it('sem busca, devolve todas', () => {
    expect(filterFlags(flags, '')).toEqual(flags);
  });

  it('busca por parte do nome, sem diferenciar maiúsculas', () => {
    expect(filterFlags(flags, 'ESCURO')).toEqual([dark]);
  });

  it('busca por parte da key', () => {
    expect(filterFlags(flags, 'check')).toEqual([checkout]);
  });

  it('ignora espaços nas pontas', () => {
    expect(filterFlags(flags, '  rápida ')).toEqual([checkout]);
  });

  it('devolve uma lista vazia quando nada combina', () => {
    expect(filterFlags(flags, 'xyz')).toEqual([]);
  });
});
