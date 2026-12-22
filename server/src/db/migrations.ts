import { readdir, readFile } from 'node:fs/promises';

const MIGRATIONS_DIR = new URL('../../migrations/', import.meta.url);

export interface Migration {
  name: string;
  sql: string;
}

/** Lê os arquivos .sql em ordem de nome: 001, 002, 003... */
export async function loadMigrations(): Promise<Migration[]> {
  const names = (await readdir(MIGRATIONS_DIR)).filter((name) => name.endsWith('.sql')).sort();
  return Promise.all(
    names.map(async (name) => ({
      name,
      sql: await readFile(new URL(name, MIGRATIONS_DIR), 'utf8'),
    })),
  );
}
