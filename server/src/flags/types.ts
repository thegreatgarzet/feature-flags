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

/** A flag completa, como sai do banco. */
export interface Flag extends FlagRules {
  /** BIGINT chega como texto: ele pode passar do maior inteiro seguro do JavaScript. */
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

/** O necessário para criar. O resto usa os padrões do banco: a flag nasce desligada. */
export type NewFlag = Pick<Flag, 'key' | 'name' | 'description'>;

/** Só os campos que mudaram. A key não muda: ela entra no hash do sorteio. */
export type FlagPatch = Partial<
  Pick<
    Flag,
    'name' | 'description' | 'enabled' | 'rolloutPercent' | 'startsAt' | 'endsAt' | 'archivedAt'
  >
>;

export interface FlagChange {
  id: string;
  action: 'created' | 'updated' | 'archived';
  /** Flag em JSON: as datas viram texto. null na criação. */
  before: Record<string, unknown> | null;
  after: Record<string, unknown>;
  actor: string;
  createdAt: Date;
}
