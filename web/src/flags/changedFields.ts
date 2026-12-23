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
  // TODO 6:
  //   a) sem before (criação), devolva uma lista vazia
  //   b) percorra HISTORY_FIELDS e fique com os campos em que before e after são diferentes
  //   c) para cada um, devolva { field, before, after } com os valores daquele campo
  return [];
}
