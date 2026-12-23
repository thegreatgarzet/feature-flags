import type { Session } from '../api/types';

/**
 * Diz se esta pessoa pode mudar o campo. Serve só para a tela travar o que não pode:
 * quem protege de verdade é a API.
 */
export function canEdit(session: Session, field: string): boolean {
  // TODO 4: admin pode tudo; visitante, só o que está em session.visitorFields.
  return true;
}
