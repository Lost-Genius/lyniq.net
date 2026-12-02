CREATE SCHEMA IF NOT EXISTS economic_sandbox;
CREATE TABLE IF NOT EXISTS economic_sandbox.checkpoints (
  id bigserial PRIMARY KEY, owner_id integer NOT NULL REFERENCES newsroom.users(id),
  run_id uuid NOT NULL, month integer NOT NULL CHECK(month BETWEEN 0 AND 600),
  model_version text NOT NULL, data_version text NOT NULL, sha256 text NOT NULL,
  payload bytea NOT NULL CHECK(octet_length(payload) <= 1500000),
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(owner_id,run_id,month)
);
CREATE TABLE IF NOT EXISTS economic_sandbox.findings (
  id bigserial PRIMARY KEY, owner_id integer NOT NULL REFERENCES newsroom.users(id),
  checkpoint_id bigint NOT NULL REFERENCES economic_sandbox.checkpoints(id),
  note text NOT NULL CHECK(length(note) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS economic_sandbox.rate_limits (
  key text PRIMARY KEY, window_start timestamptz NOT NULL DEFAULT now(), count integer NOT NULL
);
COMMENT ON SCHEMA economic_sandbox IS 'Lyniq economic simulation checkpoints and private findings. Additive schema, preserve legacy auth and unrelated data';
