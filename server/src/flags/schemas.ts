import { z } from 'zod';
import type { FlagPatch } from './types.js';

const name = z.string().trim().min(1).max(100);
const description = z.string().trim().max(500);

/** Data em texto (2026-06-10T00:00:00Z), convertida para Date. Aceita null para limpar. */
const nullableDate = z.iso
  .datetime({ offset: true })
  .transform((text) => new Date(text))
  .nullable();

/** Modelo pronto: o corpo do POST. strictObject recusa campos desconhecidos. */
export const newFlagSchema = z.strictObject({
  key: z
    .string()
    .max(60)
    .regex(/^[a-z0-9-]+$/, 'Use só letras minúsculas, números e hífen.'),
  name,
  description: description.default(''),
});

/** O corpo do PATCH: tudo é opcional, mas algo precisa vir. */
export const flagPatchSchema = z
  .strictObject({
    archived: z.boolean().optional(),
    name: name.optional(),
    description: description.optional(),
    enabled: z.boolean().optional(),
    startsAt: nullableDate.optional(),
    endsAt: nullableDate.optional(),
    rolloutPercent: z.int().min(0).max(100).optional(),
  })
  .refine((patch) => Object.keys(patch).length > 0, 'Informe ao menos um campo.');

/** O cliente diz só se quer arquivar. A data quem define é o servidor. */
export function toFlagPatch({ archived, ...fields }: z.infer<typeof flagPatchSchema>): FlagPatch {
  if (archived === undefined) return fields;
  return { ...fields, archivedAt: archived ? new Date() : null };
}

export const evaluateQuerySchema = z.object({ userId: z.string().trim().min(1).max(200) });
