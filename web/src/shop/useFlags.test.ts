import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import * as api from '../api/client';
import { useFlags } from './useFlags';

vi.mock('../api/client', () => ({ evaluateFlags: vi.fn() }));

const evaluateFlags = vi.mocked(api.evaluateFlags);
const ON = { flags: { 'dark-mode': true } };
const OFF = { flags: { 'dark-mode': false } };

const render = (userId: string) =>
  renderHook(({ userId, focusCount }) => useFlags(userId, focusCount), {
    initialProps: { userId, focusCount: 0 },
  });

beforeEach(() => {
  vi.resetAllMocks();
});

it('começa com tudo desligado e depois traz as flags do usuário', async () => {
  evaluateFlags.mockResolvedValue(ON);
  const { result } = render('cliente-1');

  expect(result.current).toEqual({});
  await waitFor(() => expect(result.current).toEqual(ON.flags));
  expect(evaluateFlags.mock.calls).toEqual([['cliente-1']]);
});

it('busca de novo quando troca o usuário ou a pessoa volta para a aba', async () => {
  evaluateFlags.mockResolvedValue(ON);
  const { rerender } = render('cliente-1');
  rerender({ userId: 'cliente-2', focusCount: 0 });
  rerender({ userId: 'cliente-2', focusCount: 1 });

  expect(evaluateFlags.mock.calls).toEqual([['cliente-1'], ['cliente-2'], ['cliente-2']]);
});

it('se a API falhar, volta tudo para desligado', async () => {
  evaluateFlags.mockResolvedValueOnce(ON).mockRejectedValueOnce(new Error('fora do ar'));
  const { result, rerender } = render('cliente-1');
  await waitFor(() => expect(result.current).toEqual(ON.flags));

  rerender({ userId: 'cliente-1', focusCount: 1 });
  await waitFor(() => expect(result.current).toEqual({}));
});

it('ignora a resposta do usuário anterior quando ela chega atrasada', async () => {
  // A resposta do cliente-1 só chega quando o teste mandar.
  const slow = Promise.withResolvers<typeof ON>();
  evaluateFlags.mockReturnValueOnce(slow.promise).mockResolvedValueOnce(OFF);
  const { result, rerender } = render('cliente-1');
  rerender({ userId: 'cliente-2', focusCount: 0 });
  await waitFor(() => expect(result.current).toEqual(OFF.flags));

  slow.resolve(ON);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(result.current).toEqual(OFF.flags);
});
