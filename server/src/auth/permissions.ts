export type Role = 'visitor' | 'admin';

/** O que um visitante pode mudar: só campos com valores limitados, nunca texto livre. */
export const VISITOR_FIELDS: readonly string[] = [
  'enabled',
  'rolloutPercent',
  'startsAt',
  'endsAt',
];

/**
 * Dos campos enviados, devolve os que essa pessoa NÃO pode mudar.
 * Lista vazia quer dizer que está tudo liberado.
 */
export function forbiddenFields(role: Role, fields: string[]): string[] {
  if (role === 'admin') {
    return [];
  } else {
    const removeFields = new Set(VISITOR_FIELDS);
    return fields.filter((item) => !removeFields.has(item));
  }
}
