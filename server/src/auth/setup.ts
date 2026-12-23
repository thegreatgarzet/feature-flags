import { randomBytes } from 'node:crypto';
import { appendFile, readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { hashPassword } from './password.js';

// Pede a senha do admin e grava no .env só o hash dela, mais um segredo para as sessões.
const ENV_FILE = '.env';
const MIN_LENGTH = 12;

/** Lê uma linha sem mostrar na tela o que está sendo digitado. */
function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const terminal = process.stdin.isTTY === true;
  const input = createInterface({ input: process.stdin, output: silent, terminal });
  return new Promise((resolve) => {
    let answer = '';
    input.once('line', (line) => {
      answer = line;
      input.close();
    });
    input.once('close', () => {
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

const current = await readFile(ENV_FILE, 'utf8').catch(() => '');

if (/^(ADMIN_PASSWORD_HASH|SESSION_SECRET)=/m.test(current)) {
  console.error('O .env já tem uma senha. Para trocar, apague as linhas ADMIN_PASSWORD_HASH e');
  console.error('SESSION_SECRET do arquivo e rode este comando de novo.');
  process.exitCode = 1;
} else {
  const password = await askHidden('Senha do admin (o texto não aparece): ');
  if (password.length < MIN_LENGTH) {
    console.error(`Use pelo menos ${MIN_LENGTH} caracteres. Nada foi gravado.`);
    process.exitCode = 1;
  } else {
    const lines = [
      `ADMIN_PASSWORD_HASH="${await hashPassword(password)}"`,
      `SESSION_SECRET="${randomBytes(32).toString('hex')}"`,
    ];
    const separator = current === '' || current.endsWith('\n') ? '' : '\n';
    await appendFile(ENV_FILE, `${separator}${lines.join('\n')}\n`);
    console.log('Pronto: hash da senha e segredo das sessões gravados no .env.');
  }
}
