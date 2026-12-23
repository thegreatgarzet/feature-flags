import { describe, expect, it, vi } from 'vitest';
import { listFlags, logout, updateFlag } from './client';

/** Troca o fetch do navegador por um que devolve sempre esta resposta. */
function stubFetch(status: number, body: string | null) {
  const fetchMock = vi.fn(async (_url: string, _options?: RequestInit) => {
    return new Response(body, { status });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('request', () => {
  it('chama /api e devolve o JSON da resposta', async () => {
    const fetchMock = stubFetch(200, '[{"key":"dark-mode"}]');

    expect(await listFlags()).toEqual([{ key: 'dark-mode' }]);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/flags');
  });

  it('repassa as opções ao fetch', async () => {
    const fetchMock = stubFetch(200, '{}');
    await updateFlag('dark-mode', { enabled: true });

    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/flags/dark-mode');
    expect(options).toMatchObject({ method: 'PATCH', body: '{"enabled":true}' });
  });

  it('lança um ApiError com a mensagem e o código quando a API recusa', async () => {
    stubFetch(403, '{"error":"Sem permissão para alterar estes campos."}');

    await expect(updateFlag('dark-mode', { name: 'Outro' })).rejects.toMatchObject({
      message: 'Sem permissão para alterar estes campos.',
      status: 403,
    });
  });

  it('aceita uma resposta 204, que não tem corpo', async () => {
    stubFetch(204, null);

    await expect(logout()).resolves.toBeUndefined();
  });
});
