import type { FlagForm } from '../api/types';

/** Compara o formulário com a flag salva e devolve só o que mudou. */
export function buildPatch(original: FlagForm, form: FlagForm): Partial<FlagForm> {
  // TODO 5: devolva um objeto só com os campos de form diferentes dos de original.
  //   Object.entries(form) transforma o objeto em uma lista de pares [campo, valor],
  //   e Object.fromEntries(pares) faz o caminho de volta.
  //   O TypeScript vê o campo como string: para ler o original, use
  //   original[field as keyof FlagForm]
  return form;
}
