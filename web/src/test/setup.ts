import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Cada teste começa com a tela vazia.
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
