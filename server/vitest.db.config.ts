import { defineConfig } from 'vitest/config';

// O tempo é maior porque o banco na nuvem pode estar "dormindo".
export default defineConfig({
  test: { include: ['src/**/*.db.test.ts'], testTimeout: 15_000, hookTimeout: 30_000 },
});
