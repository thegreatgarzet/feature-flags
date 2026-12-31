import { useEffect, useState } from 'react';

/**
 * Conta quantas vezes a pessoa voltou para esta aba. Serve para buscar as flags de novo
 * depois de mudar algo no painel, em outra aba.
 */
export function useFocusCount(): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const handleFocus = () => setCount((current) => current + 1);
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  return count;
}
