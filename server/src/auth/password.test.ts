import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

describe('senha', () => {
  it('aceita a senha certa e recusa a errada', async () => {
    const stored = await hashPassword('correct horse');
    expect(await verifyPassword('correct horse', stored)).toBe(true);
    expect(await verifyPassword('wrong horse', stored)).toBe(false);
  });

  it('não guarda a senha, e gera um hash diferente a cada vez', async () => {
    const first = await hashPassword('correct horse');
    expect(first).not.toContain('correct');
    expect(await hashPassword('correct horse')).not.toBe(first);
  });

  it('recusa qualquer senha quando o hash salvo está vazio', async () => {
    expect(await verifyPassword('', '')).toBe(false);
  });
});
