/** Os mesmos dados da API. Aqui as datas são texto: JSON não tem tipo de data. */
export interface Flag {
  id: string;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  /** De 0 a 100. */
  rolloutPercent: number;
  startsAt: string | null;
  endsAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type NewFlag = Pick<Flag, 'key' | 'name' | 'description'>;

/** Os campos da tela de edição. */
export type FlagForm = Pick<
  Flag,
  'name' | 'description' | 'enabled' | 'rolloutPercent' | 'startsAt' | 'endsAt'
>;

export type FlagPatch = Partial<FlagForm> & { archived?: boolean };

export interface FlagChange {
  id: string;
  action: 'created' | 'updated' | 'archived';
  /** null na criação. */
  before: Flag | null;
  after: Flag;
  actor: string;
  createdAt: string;
}

export interface Session {
  role: 'visitor' | 'admin';
  /** O que um visitante pode mudar. Quem define é a API. */
  visitorFields: string[];
}
