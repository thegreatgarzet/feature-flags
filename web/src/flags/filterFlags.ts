import type { Flag } from '../api/types';

/** Busca pelo nome ou pela key, sem diferenciar maiúsculas de minúsculas. */
export function filterFlags(flags: Flag[], search: string): Flag[] {
  // TODO 2: devolva só as flags em que o nome OU a key contém o texto buscado.
  //   Antes de comparar, tire os espaços das pontas da busca e deixe tudo em minúsculas.
  return flags;
}
