import { describe, expect, it } from 'vitest';
import { forbiddenFields } from './permissions.js';

describe('forbiddenFields', () => {
  it('libera tudo para o admin', () => {
    expect(forbiddenFields('admin', ['name', 'archived', 'enabled'])).toEqual([]);
  });

  it('libera liga/desliga, porcentagem e datas para o visitante', () => {
    const fields = ['enabled', 'rolloutPercent', 'startsAt', 'endsAt'];
    expect(forbiddenFields('visitor', fields)).toEqual([]);
  });

  it('aponta só os campos que o visitante não pode mudar', () => {
    const fields = ['enabled', 'name', 'description', 'archived'];
    expect(forbiddenFields('visitor', fields)).toEqual(['name', 'description', 'archived']);
  });

  it('bloqueia campos que ainda não existem, por segurança', () => {
    expect(forbiddenFields('visitor', ['somethingNew'])).toEqual(['somethingNew']);
  });
});
