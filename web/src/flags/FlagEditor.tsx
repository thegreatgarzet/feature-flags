import { type FormEvent, useState } from 'react';
import type { Flag, FlagForm, FlagPatch } from '../api/types';
import { canEdit } from '../auth/permissions';
import { useSession } from '../auth/SessionContext';
import { buildPatch } from './buildPatch';
import { fromInputValue, toInputValue } from './dates';
import { RolloutScale } from './RolloutScale';
import { Switch } from './Switch';

interface FlagEditorProps {
  flag: Flag;
  saved: boolean;
  onSave: (patch: FlagPatch) => void;
}

export function FlagEditor({ flag, saved, onSave }: FlagEditorProps) {
  const { session } = useSession();
  const [form, setForm] = useState<FlagForm>({
    name: flag.name,
    description: flag.description,
    enabled: flag.enabled,
    rolloutPercent: flag.rolloutPercent,
    startsAt: flag.startsAt,
    endsAt: flag.endsAt,
  });
  const [confirmingArchive, setConfirmingArchive] = useState(false);

  const change = (patch: Partial<FlagForm>) => setForm({ ...form, ...patch });
  const isLocked = (field: string) => !canEdit(session, field);

  const patch = buildPatch(flag, form);
  const hasChanges = Object.keys(patch).length > 0;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSave(patch);
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="field-row">
        <span>{form.enabled ? 'Ligada' : 'Desligada'}</span>
        <Switch
          label="Flag ligada"
          checked={form.enabled}
          disabled={isLocked('enabled')}
          onToggle={() => change({ enabled: !form.enabled })}
        />
      </div>

      <label className="rollout">
        <span className="rollout-title">
          Quem recebe <output>{form.rolloutPercent}%</output>
        </span>
        <RolloutScale percent={form.rolloutPercent} />
        <input
          type="range"
          min={0}
          max={100}
          value={form.rolloutPercent}
          disabled={isLocked('rolloutPercent')}
          onChange={(event) => change({ rolloutPercent: Number(event.target.value) })}
        />
      </label>

      <div className="dates">
        <label>
          Início
          <input
            type="datetime-local"
            value={toInputValue(form.startsAt)}
            disabled={isLocked('startsAt')}
            onChange={(event) => change({ startsAt: fromInputValue(event.target.value) })}
          />
        </label>
        <label>
          Fim
          <input
            type="datetime-local"
            value={toInputValue(form.endsAt)}
            disabled={isLocked('endsAt')}
            onChange={(event) => change({ endsAt: fromInputValue(event.target.value) })}
          />
        </label>
      </div>

      <label>
        Nome
        <input
          required
          maxLength={100}
          value={form.name}
          disabled={isLocked('name')}
          onChange={(event) => change({ name: event.target.value })}
        />
      </label>
      <label>
        Descrição
        <textarea
          rows={3}
          maxLength={500}
          value={form.description}
          disabled={isLocked('description')}
          onChange={(event) => change({ description: event.target.value })}
        />
      </label>

      <div className="actions">
        <button className="primary" disabled={!hasChanges}>
          Salvar
        </button>
        {saved && !hasChanges && (
          <span className="note" role="status">
            Alterações salvas.
          </span>
        )}
        {confirmingArchive ? (
          <span className="confirm">
            <button type="button" className="danger" onClick={() => onSave({ archived: true })}>
              Confirmar arquivamento
            </button>
            <button type="button" onClick={() => setConfirmingArchive(false)}>
              Cancelar
            </button>
          </span>
        ) : (
          <button
            type="button"
            className={isLocked('archived') ? 'confirm locked' : 'confirm'}
            disabled={isLocked('archived')}
            onClick={() => setConfirmingArchive(true)}
          >
            Arquivar
          </button>
        )}
      </div>
    </form>
  );
}
