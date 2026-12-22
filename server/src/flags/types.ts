/** Os campos da flag que importam para decidir se ela está ativa. */
export interface FlagRules {
  key: string;
  enabled: boolean;
  /** De 0 a 100. */
  rolloutPercent: number;
  /** null = sem data de início. */
  startsAt: Date | null;
  /** null = sem data de fim. */
  endsAt: Date | null;
  /** null = não arquivada. */
  archivedAt: Date | null;
}
