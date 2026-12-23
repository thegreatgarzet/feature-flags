import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // A tela chama /api, e o Vite repassa à API. Para o navegador, tudo vem do mesmo endereço,
    // e o cookie de sessão funciona sem configuração extra.
    proxy: { '/api': 'http://localhost:3001' },
  },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
});
