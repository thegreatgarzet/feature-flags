import type { Flag } from '../api/types';

/** Busca pelo nome ou pela key, sem diferenciar maiúsculas de minúsculas. */
export function filterFlags(flags: Flag[], search: string): Flag[] {
  const trimmedText = search.trim().toLowerCase();

  const returnedFlags = [];

  for (const flag of flags) {
    if (
      flag.key.toLowerCase().includes(trimmedText) ||
      flag.name.toLowerCase().includes(trimmedText)
    ) {
      returnedFlags.push(flag);
    }
  }

  return returnedFlags;
}
