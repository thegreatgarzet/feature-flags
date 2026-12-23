import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../api/client';
import { makeFlag } from '../test/fixtures';
import { FlagsPage } from './FlagsPage';

// Troca só as chamadas à API: estes testes não dependem do request (TODO 1).
vi.mock('../api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof api>()),
  listFlags: vi.fn(),
  updateFlag: vi.fn(),
}));

const dark = makeFlag({ key: 'dark-mode', name: 'Modo escuro', enabled: false });
const banner = makeFlag({ id: '2', key: 'promo-banner', name: 'Faixa de oferta', enabled: true });

const renderPage = () => render(<FlagsPage />, { wrapper: MemoryRouter });
const isOn = (element: HTMLElement) => element.getAttribute('aria-checked') === 'true';

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(api.listFlags).mockResolvedValue([dark, banner]);
});

describe('carregar', () => {
  it('busca as flags uma vez e mostra na lista', async () => {
    renderPage();

    await screen.findByText('Modo escuro');
    await screen.findByText('Faixa de oferta');
    expect(api.listFlags).toHaveBeenCalledTimes(1);
  });

  it('mostra a mensagem quando a busca falha', async () => {
    vi.mocked(api.listFlags).mockRejectedValue(new Error('Erro interno.'));
    renderPage();

    expect((await screen.findByRole('alert')).textContent).toBe('Erro interno.');
  });
});

describe('ligar e desligar', () => {
  it('envia o contrário do valor atual e atualiza só aquela flag', async () => {
    vi.mocked(api.updateFlag).mockResolvedValue({ ...dark, enabled: true });
    renderPage();
    await userEvent.click(await screen.findByRole('switch', { name: 'Ligar Modo escuro' }));

    expect(api.updateFlag).toHaveBeenCalledWith('dark-mode', { enabled: true });
    await vi.waitFor(() => {
      expect(screen.getAllByRole('switch').map(isOn)).toEqual([true, true]);
    });
  });

  it('se a API recusar, mostra a mensagem e mantém o valor antigo', async () => {
    vi.mocked(api.updateFlag).mockRejectedValue(new Error('Flag não encontrada.'));
    renderPage();
    await userEvent.click(await screen.findByRole('switch', { name: 'Ligar Modo escuro' }));

    expect((await screen.findByRole('alert')).textContent).toBe('Flag não encontrada.');
    expect(screen.getAllByRole('switch').map(isOn)).toEqual([false, true]);
  });
});
