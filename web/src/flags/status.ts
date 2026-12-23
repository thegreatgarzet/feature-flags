import type { Flag } from '../api/types';
import { formatDate } from './dates';

export interface FlagStatus {
  tone: 'on' | 'waiting' | 'off';
  label: string;
}

/** Resume a flag em uma frase. As regras são as mesmas do isFlagActive da API. */
export function getStatus(flag: Flag, now: Date): FlagStatus {
  if (!flag.enabled) return { tone: 'off', label: 'Desligada' };
  if (flag.startsAt !== null && now < new Date(flag.startsAt)) {
    return { tone: 'waiting', label: `Começa em ${formatDate(flag.startsAt)}` };
  }
  if (flag.endsAt !== null && now >= new Date(flag.endsAt)) {
    return { tone: 'off', label: `Terminou em ${formatDate(flag.endsAt)}` };
  }
  if (flag.rolloutPercent === 0) return { tone: 'off', label: 'Ninguém recebe' };
  if (flag.rolloutPercent === 100) return { tone: 'on', label: 'Ativa para todos' };
  return { tone: 'on', label: `Ativa para ${flag.rolloutPercent}%` };
}
