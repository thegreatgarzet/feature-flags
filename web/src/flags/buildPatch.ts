import type { FlagForm } from '../api/types';

/** Compara o formulário com a flag salva e devolve só o que mudou. */
export function buildPatch(original: FlagForm, form: FlagForm): Partial<FlagForm> {
  const changes = Object.entries(form).filter(
    ([field, value]) => value !== original[field as keyof typeof original],
  );

  return Object.fromEntries(changes);
}
