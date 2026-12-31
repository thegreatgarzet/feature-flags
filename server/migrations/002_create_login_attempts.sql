-- Uma linha por tentativa de login. client identifica quem tentou, sem guardar o IP.
CREATE TABLE login_attempts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX login_attempts_idx ON login_attempts (client, created_at);
