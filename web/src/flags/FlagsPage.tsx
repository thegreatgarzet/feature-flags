import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { errorMessage, listFlags, updateFlag } from '../api/client';
import type { Flag } from '../api/types';
import { useSession } from '../auth/SessionContext';
import { filterFlags } from './filterFlags';
import { FlagRow } from './FlagRow';

export function FlagsPage() {
  const { session } = useSession();
  /** null = ainda não chegou. É diferente de [], que é "chegou e não há nenhuma". */
  const [flags, setFlags] = useState<Flag[] | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listFlags()
      .then((result) => setFlags(result))
      .catch((error) => setError(errorMessage(error)));
  }, []);

  async function handleToggle(flag: Flag) {
    setError(null);
    try {
      const updatedFlag = await updateFlag(flag.key, { enabled: !flag.enabled });
      setFlags((current) => {
        if (current === null) return null;
        return current.map((listedFlag) =>
          listedFlag.key === flag.key ? updatedFlag : listedFlag,
        );
      });
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  const visible = filterFlags(flags ?? [], search);

  return (
    <>
      <div className="page-head">
        <h1>Flags</h1>
        {session.role === 'admin' ? (
          <Link className="button primary" to="/new">
            Nova flag
          </Link>
        ) : (
          <button className="locked" disabled>
            Nova flag
          </button>
        )}
      </div>

      <input
        className="search"
        type="search"
        aria-label="Buscar flag"
        placeholder="Buscar por nome ou key"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {flags === null && !error && <p className="note">Carregando…</p>}
      {flags?.length === 0 && <p className="note">Nenhuma flag criada ainda.</p>}
      {flags !== null && flags.length > 0 && visible.length === 0 && (
        <p className="note">Nenhuma flag encontrada para “{search}”.</p>
      )}

      <ul className="flag-list">
        {visible.map((flag) => (
          <FlagRow key={flag.key} flag={flag} onToggle={() => handleToggle(flag)} />
        ))}
      </ul>
    </>
  );
}
