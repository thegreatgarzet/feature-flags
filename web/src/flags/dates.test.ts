import { describe, expect, it } from 'vitest';
import { fromInputValue, toInputValue } from './dates';

describe('datas do formulário', () => {
  it('campo vazio e null são a mesma coisa', () => {
    expect(toInputValue(null)).toBe('');
    expect(fromInputValue('')).toBeNull();
  });

  it('ida e volta mantém o mesmo instante, em qualquer fuso', () => {
    const iso = '2026-06-10T12:30:00.000Z';
    expect(fromInputValue(toInputValue(iso))).toBe(iso);
  });
});
