import { useEffect, useState } from 'react';
import { evaluateFlags } from '../api/client';

export type FlagValues = Record<string, boolean>;

/**
 * As flags deste usuário. Busca de novo quando o usuário ou o focusCount muda.
 * Enquanto não chegam, ou se a API falhar, devolve {}: tudo conta como desligado.
 */
export function useFlags(userId: string, focusCount: number): FlagValues {
  const [flags, setFlags] = useState<FlagValues>({});

  useEffect(() => {
    let ignore = false;

    evaluateFlags(userId)
      .then((result) => {
        if (!ignore) {
          setFlags(result.flags);
        }
      })
      .catch(() => {
        if (!ignore) setFlags({});
      });

    return () => {
      ignore = true;
    };
  }, [userId, focusCount]);
  return flags;
}
