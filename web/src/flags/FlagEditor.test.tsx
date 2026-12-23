import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Session } from '../api/types';
import { SessionContext } from '../auth/SessionContext';
import { ADMIN, makeFlag, VISITOR } from '../test/fixtures';
import { FlagEditor } from './FlagEditor';

function renderEditor(session: Session) {
  const onSave = vi.fn();
  render(
    <SessionContext value={{ session, login: vi.fn(), logout: vi.fn() }}>
      <FlagEditor flag={makeFlag()} saved={false} onSave={onSave} />
    </SessionContext>,
  );
  return onSave;
}

const isLocked = (label: string) => screen.getByLabelText<HTMLInputElement>(label).disabled;

describe('tela de edição', () => {
  it('trava para o visitante o que a API não deixa mudar', () => {
    renderEditor(VISITOR);

    expect(isLocked('Nome')).toBe(true);
    expect(isLocked('Descrição')).toBe(true);
    expect(isLocked('Início')).toBe(false);
    expect(isLocked('Flag ligada')).toBe(false);
  });

  it('deixa tudo aberto para o admin', () => {
    renderEditor(ADMIN);

    expect(isLocked('Nome')).toBe(false);
    expect(isLocked('Início')).toBe(false);
  });

  it('salva só o que mudou', async () => {
    const onSave = renderEditor(VISITOR);
    await userEvent.click(screen.getByRole('switch', { name: 'Flag ligada' }));
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(onSave).toHaveBeenCalledWith({ enabled: true });
  });
});
