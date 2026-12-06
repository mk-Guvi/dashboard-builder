CREATE TABLE IF NOT EXISTS report_list (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_name text NOT NULL,
  report_url text NOT NULL UNIQUE,
  draft_state jsonb,
  main_state jsonb
);

CREATE TABLE IF NOT EXISTS metric (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  campaign_name text,
  campaign_id text,
  impressions numeric,
  clicks numeric,
  conversions numeric,
  cost numeric,
  ctr numeric,
  cpc numeric,
  cpa numeric,
  roas numeric,
  date timestamptz,
  time text,
  device_type text,
  platform text,
  country text,
  region text,
  city text,
  age_group text,
  gender text
);
