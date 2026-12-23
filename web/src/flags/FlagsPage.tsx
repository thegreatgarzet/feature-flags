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

  // TODO 3a: quando a tela abrir, busque as flags (listFlags) e guarde com setFlags.
  //   Se der errado, mostre com setError(errorMessage(error)).
  //   Buscar dados ao abrir é trabalho para o useEffect. A lista vazia no fim, [], faz rodar
  //   só uma vez: useEffect(() => { ... }, []);

  async function handleToggle(flag: Flag) {
    // TODO 3b:
    //   1) limpe o erro anterior
    //   2) envie só o enabled, com o valor contrário ao atual (updateFlag)
    //   3) troque na lista a flag antiga pela que a API devolveu. Não altere a lista atual:
    //      crie outra com map, senão o React não percebe a mudança
    //   4) se der errado, mostre a mensagem, como no 3a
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
