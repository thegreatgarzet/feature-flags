import type { Flag, FlagChange } from '../api/types';

/** Os campos que aparecem no histórico. updatedAt fica fora: ele muda sempre. */
export const HISTORY_FIELDS = [
  'name',
  'description',
  'enabled',
  'rolloutPercent',
  'startsAt',
  'endsAt',
] as const satisfies readonly (keyof Flag)[];

export interface FieldChange {
  field: (typeof HISTORY_FIELDS)[number];
  before: Flag[keyof Flag];
  after: Flag[keyof Flag];
}

/** O que mudou em um registro do histórico. Na criação não há "antes": a lista fica vazia. */
export function changedFields({
  before,
  after,
}: Pick<FlagChange, 'before' | 'after'>): FieldChange[] {
  if (before === null) {
    return [];
  }
  const changes = HISTORY_FIELDS.filter((field) => before[field] !== after[field]).map((field) => ({
    field,
    before: before[field],
    after: after[field],
  }));

  return changes;
}
