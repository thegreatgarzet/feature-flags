import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const KEY_LENGTH = 64;
const deriveKey = promisify<string, Buffer, number, Buffer>(scrypt);

/**
 * Transforma a senha em "salt:hash". Não dá para voltar do hash para a senha.
 * O salt é aleatório: duas senhas iguais geram resultados diferentes.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await deriveKey(password, salt, KEY_LENGTH);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

/** Refaz o cálculo com o mesmo salt e compara. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt = '', hash = ''] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');
  const actual = await deriveKey(password, Buffer.from(salt, 'hex'), KEY_LENGTH);
  // Leva sempre o mesmo tempo, para a demora não dar pistas sobre o valor certo.
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}
