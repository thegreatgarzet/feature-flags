import type { FlagPatch, NewFlag } from '../flags/types.js';

export interface Example {
  flag: NewFlag;
  /** O que muda em relação à flag recém-criada, que nasce desligada e com 100%. */
  patch: FlagPatch;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const daysFrom = (now: Date, days: number) => new Date(now.getTime() + days * DAY_MS);

/** As flags da loja de demonstração. As datas acompanham o dia da restauração. */
export const getExamples = (now: Date): Example[] => [
  {
    flag: {
      key: 'dark-mode',
      name: 'Tema escuro',
      description: 'Deixa a loja com fundo escuro.',
    },
    patch: { enabled: false },
  },
  {
    flag: {
      key: 'promo-banner',
      name: 'Faixa de promoção',
      description: 'Mostra o aviso de frete grátis no topo da loja.',
    },
    patch: { enabled: true, startsAt: daysFrom(now, -1), endsAt: daysFrom(now, 7) },
  },
  {
    flag: {
      key: 'new-checkout',
      name: 'Novo checkout',
      description: 'Troca os três passos da compra por um só.',
    },
    patch: { enabled: true, rolloutPercent: 50 },
  },
];
