
CREATE TABLE flags(
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    key TEXT NOT NULL UNIQUE CHECK (key ~ '^[a-z0-9-]+$'),
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    enabled BOOLEAN NOT NULL DEFAULT false,
    rollout_percent INTEGER NOT NULL DEFAULT 100 CHECK (rollout_percent>= 0 AND rollout_percent <=100),
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at)
);

CREATE TABLE flag_changes(
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
    flag_id BIGINT NOT NULL REFERENCES flags (id),
    action TEXT NOT NULL CHECK (action IN ('created', 'updated', 'archived')),
    before          jsonb,
    after           jsonb NOT NULL,
    actor TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX flags_changes_idx ON flag_changes (flag_id, created_at DESC);
