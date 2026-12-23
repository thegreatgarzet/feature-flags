import type { Session } from '../api/types';

/**
 * Diz se esta pessoa pode mudar o campo. Serve só para a tela travar o que não pode:
 * quem protege de verdade é a API.
 */
export function canEdit(session: Session, field: string): boolean {
  if (session.role === 'admin') {
    return true;
  }

  if (session.role === 'visitor' && session.visitorFields.includes(field)) {
    return true;
  }

  return false;
}
