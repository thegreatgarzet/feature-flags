import type { FlagChange } from '../api/types';
import { changedFields, type FieldChange } from './changedFields';
import { formatDate } from './dates';

const ACTIONS = { created: 'Criada', updated: 'Alterada', archived: 'Arquivada' };
const ACTORS: Record<string, string> = {
  admin: 'administrador',
  visitor: 'visitante',
  system: 'sistema',
};
const LABELS: Record<FieldChange['field'], string> = {
  name: 'Nome',
  description: 'Descrição',
  enabled: 'Estado',
  rolloutPercent: 'Quem recebe',
  startsAt: 'Início',
  endsAt: 'Fim',
};

function formatValue(field: FieldChange['field'], value: FieldChange['before']): string {
  if (field === 'enabled') return value ? 'ligada' : 'desligada';
  if (field === 'rolloutPercent') return `${value}%`;
  if (value === null || value === '') return 'vazio';
  if (field === 'startsAt' || field === 'endsAt') return formatDate(String(value));
  return String(value);
}

export function FlagHistory({ changes }: { changes: FlagChange[] }) {
  return (
    <section className="history">
      <h2>Histórico</h2>
      <ol>
        {changes.map((change) => (
          <li key={change.id}>
            <strong>{ACTIONS[change.action]}</strong> por {ACTORS[change.actor] ?? change.actor}
            <time dateTime={change.createdAt}>{formatDate(change.createdAt)}</time>
            {changedFields(change).map(({ field, before, after }) => (
              <p key={field}>
                {LABELS[field]}: <del>{formatValue(field, before)}</del>{' '}
                <ins>{formatValue(field, after)}</ins>
              </p>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}
