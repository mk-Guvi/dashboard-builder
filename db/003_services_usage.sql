CREATE TABLE IF NOT EXISTS datasets (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  table_name text NOT NULL,
  row_count integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS services_usage (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usage_date date NOT NULL,
  service text NOT NULL,
  region text NOT NULL,
  requests bigint NOT NULL,
  errors bigint NOT NULL,
  p95_ms integer,
  cost_usd numeric
);

INSERT INTO datasets (slug, name, description, table_name, row_count)
VALUES (
  'services-usage',
  'Services usage',
  'Thirty days of usage for eight services, loaded from service-usage.json.',
  'services_usage',
  0
)
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    description = EXCLUDED.description,
    table_name = EXCLUDED.table_name;
