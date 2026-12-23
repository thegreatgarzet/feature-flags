import { describe, expect, it } from 'vitest';
import type { FlagForm } from '../api/types';
import { buildPatch } from './buildPatch';

const original: FlagForm = {
  name: 'Modo escuro',
  description: '',
  enabled: true,
  rolloutPercent: 50,
  startsAt: '2026-06-01T12:00:00.000Z',
  endsAt: null,
};

describe('buildPatch', () => {
  it('sem mudanças, devolve um objeto vazio', () => {
    expect(buildPatch(original, { ...original })).toEqual({});
  });

  it('devolve só os campos que mudaram', () => {
    const form = { ...original, name: 'Tema escuro', rolloutPercent: 75 };
    expect(buildPatch(original, form)).toEqual({ name: 'Tema escuro', rolloutPercent: 75 });
  });

  it('não perde mudanças para false, 0 e null', () => {
    const form = { ...original, enabled: false, rolloutPercent: 0, startsAt: null };
    expect(buildPatch(original, form)).toEqual({
      enabled: false,
      rolloutPercent: 0,
      startsAt: null,
    });
  });
});
