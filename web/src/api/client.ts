import type { Flag, FlagChange, FlagPatch, NewFlag, Session } from './types';

/** Um erro que a API respondeu, com a mensagem dela. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** O código HTTP: 401, 403, 404... */
    readonly status: number,
  ) {
    super(message);
  }
}

/** Lê o { error } da resposta. Se não houver (API desligada, por exemplo), usa um texto padrão. */
async function readErrorMessage(response: Response): Promise<string> {
  const body = await response.json().catch(() => null);
  return body?.error ?? 'Não foi possível falar com a API.';
}

/** Todas as chamadas à API passam por aqui. */
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  // TODO 1:
  //   a) chame fetch com `/api${path}` e as opções. Ele devolve uma Promise de Response
  //   b) o fetch NÃO lança erro quando a API responde 403 ou 500: confira response.ok.
  //      Se for false, lance new ApiError com a mensagem (readErrorMessage) e response.status
  //   c) a resposta 204 não tem corpo: devolva undefined as T
  //   d) nos outros casos, devolva o JSON da resposta
  throw new Error('TODO 1: request');
}

const withBody = (method: 'POST' | 'PATCH', body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const flagPath = (key: string) => `/flags/${encodeURIComponent(key)}`;

export const listFlags = () => request<Flag[]>('/flags');

export const createFlag = (flag: NewFlag) => request<Flag>('/flags', withBody('POST', flag));

export const updateFlag = (key: string, patch: FlagPatch) =>
  request<Flag>(flagPath(key), withBody('PATCH', patch));

export const listChanges = (key: string) => request<FlagChange[]>(`${flagPath(key)}/changes`);

export const getSession = () => request<Session>('/session');

export const login = (password: string) =>
  request<{ role: 'admin' }>('/session', withBody('POST', { password }));

export const logout = () => request<void>('/session', { method: 'DELETE' });

/** O texto para mostrar na tela, seja qual for o erro. */
export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Algo deu errado.';
