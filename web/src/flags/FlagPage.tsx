import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { errorMessage, listChanges, listFlags, updateFlag } from '../api/client';
import type { Flag, FlagChange, FlagPatch } from '../api/types';
import { FlagEditor } from './FlagEditor';
import { FlagHistory } from './FlagHistory';

export function FlagPage() {
  const { key = '' } = useParams();
  const navigate = useNavigate();
  const [flag, setFlag] = useState<Flag | null>(null);
  const [changes, setChanges] = useState<FlagChange[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const [flags, changes] = await Promise.all([listFlags(), listChanges(key)]);
      const found = flags.find((item) => item.key === key);
      if (!found) throw new Error('Esta flag foi arquivada.');
      setFlag(found);
      setChanges(changes);
    }
    load().catch((error) => setError(errorMessage(error)));
  }, [key]);

  async function handleSave(patch: FlagPatch) {
    setError(null);
    setSaved(false);
    try {
      const updated = await updateFlag(key, patch);
      if (updated.archivedAt !== null) {
        navigate('/');
        return;
      }
      setFlag(updated);
      setSaved(true);
      setChanges(await listChanges(key));
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  return (
    <>
      <Link className="back" to="/">
        Voltar às flags
      </Link>
      {!flag && !error && <p className="note">Carregando…</p>}
      {flag && (
        <div className="page-head">
          <h1>{flag.name}</h1>
          <code>{flag.key}</code>
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {flag && (
        <div className="columns">
          {/* Mudar a key do React recria o formulário com os valores que acabaram de ser salvos. */}
          <FlagEditor key={flag.updatedAt} flag={flag} saved={saved} onSave={handleSave} />
          <FlagHistory changes={changes} />
        </div>
      )}
    </>
  );
}
