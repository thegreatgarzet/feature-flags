import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import * as api from '../api/client';
import type { Session } from '../api/types';

interface SessionValue {
  session: Session;
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
}

/** Até a API responder, a tela trata a pessoa como visitante. */
const VISITOR: Session = { role: 'visitor', visitorFields: [] };

/** Deixa a sessão disponível em qualquer tela, sem passar de componente em componente. */
export const SessionContext = createContext<SessionValue>({
  session: VISITOR,
  login: async () => {},
  logout: async () => {},
});

export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(VISITOR);

  // Se a API estiver fora do ar, segue como visitante: a própria tela mostra o erro dela.
  const refresh = () => api.getSession().then(setSession, () => {});

  useEffect(() => {
    refresh();
  }, []);

  const value: SessionValue = {
    session,
    login: async (password) => {
      await api.login(password);
      await refresh();
    },
    logout: async () => {
      await api.logout();
      await refresh();
    },
  };

  return <SessionContext value={value}>{children}</SessionContext>;
}
