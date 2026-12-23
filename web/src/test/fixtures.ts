import type { Flag, Session } from '../api/types';

/** Uma flag pronta para os testes. Passe só o que interessa ao teste. */
export const makeFlag = (values: Partial<Flag> = {}): Flag => ({
  id: '1',
  key: 'dark-mode',
  name: 'Modo escuro',
  description: '',
  enabled: false,
  rolloutPercent: 100,
  startsAt: null,
  endsAt: null,
  archivedAt: null,
  createdAt: '2026-06-01T12:00:00.000Z',
  updatedAt: '2026-06-01T12:00:00.000Z',
  ...values,
});

const visitorFields = ['enabled', 'rolloutPercent', 'startsAt', 'endsAt'];

export const VISITOR: Session = { role: 'visitor', visitorFields };
export const ADMIN: Session = { role: 'admin', visitorFields };
