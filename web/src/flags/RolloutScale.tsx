import type { CSSProperties } from 'react';

/** Os 100 lugares do sorteio. Os preenchidos são os que recebem a novidade. */
export function RolloutScale({ percent }: { percent: number }) {
  return (
    <span
      className="scale"
      style={{ '--percent': `${percent}%` } as CSSProperties}
      aria-hidden="true"
    />
  );
}
