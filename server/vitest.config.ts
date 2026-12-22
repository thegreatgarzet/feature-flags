import { configDefaults, defineConfig } from 'vitest/config';

// Testes rápidos, sem banco. Os que usam o banco terminam em .db.test.ts.
export default defineConfig({
  test: { exclude: [...configDefaults.exclude, '**/*.db.test.ts'] },
});
