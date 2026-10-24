-- Tablas del esquema jobersity (estructura, sin datos)

create table if not exists jobersity.jb_ai_docs (
  id bigint not null default nextval('jobersity.jb_ai_docs_id_seq'::regclass),
  lead_id uuid not null,
  match_id bigint,
  kind text not null,
  status text not null default 'pending'::text,
  req_id bigint,
  content jsonb,
  error text,
  created_at timestamp with time zone not null default now(),
  done_at timestamp with time zone
);
create table if not exists jobersity.jb_ai_log (
  id bigint not null default nextval('jobersity.jb_ai_log_id_seq'::regclass),
  at timestamp with time zone default now(),
  kind text,
  lead_id uuid,
  ok boolean,
  ms integer,
  input_tokens integer,
  output_tokens integer,
  error text
);
create table if not exists jobersity.jb_ai_queue (
  id bigint not null default nextval('jobersity.jb_ai_queue_id_seq'::regclass),
  lead_id uuid not null,
  kind text not null,
  media_type text,
  data_b64 text,
  status text not null default 'pending'::text,
  attempts integer not null default 0,
  error text,
  created_at timestamp with time zone default now(),
  done_at timestamp with time zone
);
create table if not exists jobersity.jb_applications (
  id bigint not null default nextval('jobersity.jb_applications_id_seq'::regclass),
  lead_id uuid not null,
  match_id bigint,
  job_id bigint,
  status text not null default 'queued'::text,
  letter text,
  answers jsonb,
  error text,
  created_at timestamp with time zone default now(),
  ready_at timestamp with time zone,
  applied_at timestamp with time zone,
  robot_tries integer not null default 0,
  robot_at timestamp with time zone,
  robot_note text,
  final_url text,
  ats text,
  sent_by text,
  personalized boolean default false,
  score integer,
  cv_json jsonb,
  cv_at timestamp with time zone,
  cv_error text,
  cv_token uuid not null default gen_random_uuid()
);
create table if not exists jobersity.jb_apply_tpl (
  lead_id uuid not null,
  lang text not null,
  letter text,
  answers jsonb,
  created_at timestamp with time zone default now()
);
create table if not exists jobersity.jb_b2b (
  id bigint not null default nextval('jobersity.jb_b2b_id_seq'::regclass),
  created_at timestamp with time zone not null default now(),
  company text,
  name text,
  email text,
  phone text,
  employees text,
  message text,
  lang text,
  utm jsonb
);
create table if not exists jobersity.jb_country_names (
  code text not null,
  name text not null
);
create table if not exists jobersity.jb_email_log (
  id bigint not null default nextval('jobersity.jb_email_log_id_seq'::regclass),
  at timestamp with time zone not null default now(),
  lead_id uuid,
  kind text,
  to_email text,
  ok boolean,
  error text,
  resend_id text
);
create table if not exists jobersity.jb_events (
  id bigint not null default nextval('jobersity.jb_events_id_seq'::regclass),
  at timestamp with time zone not null default now(),
  lead_id uuid,
  name text not null,
  props jsonb
);
create table if not exists jobersity.jb_geo (
  code text not null,
  rx text not null,
  region text not null
);
create table if not exists jobersity.jb_jobs (
  id bigint not null default nextval('jobersity.jb_jobs_id_seq'::regclass),
  source text not null,
  ext_id text not null,
  title text not null,
  company text,
  location text,
  remote boolean default false,
  tags text,
  category text,
  job_type text,
  salary text,
  url text not null,
  description text,
  posted_at timestamp with time zone,
  fetched_at timestamp with time zone default now(),
  lang text,
  req_langs text[] not null default '{}'::text[],
  norm text
);
create table if not exists jobersity.jb_leads (
  id uuid not null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  source text,
  linkedin_url text,
  cv_path text,
  cv_filename text,
  email text,
  whatsapp text,
  work_mode text,
  cities text,
  target_role text,
  plan text default 'free'::text,
  lang text,
  utm jsonb,
  referrer text,
  last_step text,
  country text,
  seniority text,
  consent_at timestamp with time zone,
  paid_at timestamp with time zone,
  payment_ref text,
  pro_clicked_at timestamp with time zone,
  admin_notes text,
  profile jsonb,
  panel_seen_at timestamp with time zone,
  name text,
  ai_ranked_at timestamp with time zone,
  languages text[],
  email_opt_out boolean not null default false,
  welcome_sent_at timestamp with time zone,
  last_digest_at timestamp with time zone,
  adzuna_at timestamp with time zone,
  rematch_at timestamp with time zone,
  apply_consent_at timestamp with time zone,
  apply_paused boolean not null default false,
  panel_prev_seen_at timestamp with time zone,
  min_salary_eur integer,
  cv_master jsonb
);
create table if not exists jobersity.jb_li_fetch (
  id bigint not null default nextval('jobersity.jb_li_fetch_id_seq'::regclass),
  lead_id uuid not null,
  url text not null,
  slug text not null,
  email text,
  ip text,
  status text not null default 'queued'::text,
  error text,
  cost_usd numeric default 0,
  created_at timestamp with time zone not null default now(),
  done_at timestamp with time zone
);
create table if not exists jobersity.jb_matches (
  id bigint not null default nextval('jobersity.jb_matches_id_seq'::regclass),
  lead_id uuid not null,
  job_id bigint not null,
  score integer not null default 0,
  reason text,
  status text not null default 'found'::text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  ai_scored boolean not null default false,
  user_feedback text,
  emailed_at timestamp with time zone
);
create table if not exists jobersity.jb_place_alias (
  name text not null,
  rx text not null,
  cc text,
  key_rx text
);
create table if not exists jobersity.jb_place_cache (
  term text not null,
  cc text,
  at timestamp with time zone default now()
);
create table if not exists jobersity.jb_secrets (
  k text not null,
  v text not null,
  updated_at timestamp with time zone default now()
);
create table if not exists jobersity.jb_settings (
  k text not null,
  v text
);
create table if not exists jobersity.jb_sources (
  kind text not null,
  slug text not null,
  company text,
  status text not null default 'new'::text,
  jobs integer,
  last_run timestamp with time zone,
  error text
);
create table if not exists jobersity.jb_synonyms (
  es text not null,
  en text[] not null
);
create table if not exists jobersity.px_adzuna_queue (
  country text not null,
  what text not null,
  where_ text not null,
  at timestamp with time zone default now(),
  done_at timestamp with time zone
);
create table if not exists jobersity.px_jobs_lite (
  id bigint not null,
  tw text[] not null,
  w text[] not null,
  loc text,
  remote boolean,
  pa timestamp with time zone
);

-- restricciones
-- jobersity.jb_ai_docs: jb_ai_docs_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES jobersity.jb_leads(id) ON DELETE CASCADE
-- jobersity.jb_ai_docs: jb_ai_docs_pkey PRIMARY KEY (id)
-- jobersity.jb_ai_log: jb_ai_log_pkey PRIMARY KEY (id)
-- jobersity.jb_ai_queue: jb_ai_queue_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES jobersity.jb_leads(id) ON DELETE CASCADE
-- jobersity.jb_ai_queue: jb_ai_queue_pkey PRIMARY KEY (id)
-- jobersity.jb_applications: jb_applications_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES jobersity.jb_leads(id) ON DELETE CASCADE
-- jobersity.jb_applications: jb_applications_match_id_fkey FOREIGN KEY (match_id) REFERENCES jobersity.jb_matches(id) ON DELETE SET NULL
-- jobersity.jb_applications: jb_applications_match_id_key UNIQUE (match_id)
-- jobersity.jb_applications: jb_applications_pkey PRIMARY KEY (id)
-- jobersity.jb_apply_tpl: jb_apply_tpl_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES jobersity.jb_leads(id) ON DELETE CASCADE
-- jobersity.jb_apply_tpl: jb_apply_tpl_pkey PRIMARY KEY (lead_id, lang)
-- jobersity.jb_b2b: jb_b2b_pkey PRIMARY KEY (id)
-- jobersity.jb_country_names: jb_country_names_pkey PRIMARY KEY (name, code)
-- jobersity.jb_email_log: jb_email_log_pkey PRIMARY KEY (id)
-- jobersity.jb_events: jb_events_pkey PRIMARY KEY (id)
-- jobersity.jb_geo: jb_geo_pkey PRIMARY KEY (code)
-- jobersity.jb_jobs: jb_jobs_pkey PRIMARY KEY (id)
-- jobersity.jb_jobs: jb_jobs_source_ext_id_key UNIQUE (source, ext_id)
-- jobersity.jb_leads: jb_leads_pkey PRIMARY KEY (id)
-- jobersity.jb_li_fetch: jb_li_fetch_pkey PRIMARY KEY (id)
-- jobersity.jb_matches: jb_matches_job_id_fkey FOREIGN KEY (job_id) REFERENCES jobersity.jb_jobs(id) ON DELETE CASCADE
-- jobersity.jb_matches: jb_matches_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES jobersity.jb_leads(id) ON DELETE CASCADE
-- jobersity.jb_matches: jb_matches_lead_id_job_id_key UNIQUE (lead_id, job_id)
-- jobersity.jb_matches: jb_matches_pkey PRIMARY KEY (id)
-- jobersity.jb_place_alias: jb_place_alias_pkey PRIMARY KEY (name)
-- jobersity.jb_place_cache: jb_place_cache_pkey PRIMARY KEY (term)
-- jobersity.jb_secrets: jb_secrets_pkey PRIMARY KEY (k)
-- jobersity.jb_settings: jb_settings_pkey PRIMARY KEY (k)
-- jobersity.jb_sources: jb_sources_pkey PRIMARY KEY (kind, slug)
-- jobersity.jb_synonyms: jb_synonyms_pkey PRIMARY KEY (es)
-- jobersity.px_adzuna_queue: px_adzuna_queue_pkey PRIMARY KEY (country, what, where_)
-- jobersity.px_jobs_lite: px_jobs_lite_pkey PRIMARY KEY (id)

-- índices
CREATE INDEX jb_ai_docs_lead ON jobersity.jb_ai_docs USING btree (lead_id, kind, match_id);
CREATE UNIQUE INDEX jb_ai_docs_pkey ON jobersity.jb_ai_docs USING btree (id);
CREATE UNIQUE INDEX jb_ai_log_pkey ON jobersity.jb_ai_log USING btree (id);
CREATE INDEX jb_ai_queue_pending ON jobersity.jb_ai_queue USING btree (status, created_at);
CREATE UNIQUE INDEX jb_ai_queue_pkey ON jobersity.jb_ai_queue USING btree (id);
CREATE UNIQUE INDEX jb_applications_match_id_key ON jobersity.jb_applications USING btree (match_id);
CREATE UNIQUE INDEX jb_applications_pkey ON jobersity.jb_applications USING btree (id);
CREATE INDEX jb_applications_status_idx ON jobersity.jb_applications USING btree (status, created_at);
CREATE UNIQUE INDEX jb_apply_tpl_pkey ON jobersity.jb_apply_tpl USING btree (lead_id, lang);
CREATE UNIQUE INDEX jb_b2b_pkey ON jobersity.jb_b2b USING btree (id);
CREATE UNIQUE INDEX jb_country_names_pkey ON jobersity.jb_country_names USING btree (name, code);
CREATE UNIQUE INDEX jb_email_log_pkey ON jobersity.jb_email_log USING btree (id);
CREATE INDEX jb_events_at ON jobersity.jb_events USING btree (at DESC);
CREATE UNIQUE INDEX jb_events_pkey ON jobersity.jb_events USING btree (id);
CREATE UNIQUE INDEX jb_geo_pkey ON jobersity.jb_geo USING btree (code);
CREATE INDEX jb_jobs_norm_trgm ON jobersity.jb_jobs USING gin (norm gin_trgm_ops);
CREATE UNIQUE INDEX jb_jobs_pkey ON jobersity.jb_jobs USING btree (id);
CREATE INDEX jb_jobs_posted ON jobersity.jb_jobs USING btree (posted_at DESC);
CREATE UNIQUE INDEX jb_jobs_source_ext_id_key ON jobersity.jb_jobs USING btree (source, ext_id);
CREATE INDEX jb_jobs_title_company ON jobersity.jb_jobs USING btree (lower(title), COALESCE(company, ''::text));
CREATE UNIQUE INDEX jb_leads_pkey ON jobersity.jb_leads USING btree (id);
CREATE INDEX jb_li_fetch_created ON jobersity.jb_li_fetch USING btree (created_at);
CREATE UNIQUE INDEX jb_li_fetch_pkey ON jobersity.jb_li_fetch USING btree (id);
CREATE INDEX jb_li_fetch_slug ON jobersity.jb_li_fetch USING btree (slug, created_at DESC);
CREATE INDEX jb_li_fetch_status ON jobersity.jb_li_fetch USING btree (status) WHERE (status = 'queued'::text);
CREATE INDEX jb_matches_lead ON jobersity.jb_matches USING btree (lead_id, score DESC);
CREATE UNIQUE INDEX jb_matches_lead_id_job_id_key ON jobersity.jb_matches USING btree (lead_id, job_id);
CREATE UNIQUE INDEX jb_matches_pkey ON jobersity.jb_matches USING btree (id);
CREATE UNIQUE INDEX jb_place_alias_pkey ON jobersity.jb_place_alias USING btree (name);
CREATE UNIQUE INDEX jb_place_cache_pkey ON jobersity.jb_place_cache USING btree (term);
CREATE UNIQUE INDEX jb_secrets_pkey ON jobersity.jb_secrets USING btree (k);
CREATE UNIQUE INDEX jb_settings_pkey ON jobersity.jb_settings USING btree (k);
CREATE UNIQUE INDEX jb_sources_pkey ON jobersity.jb_sources USING btree (kind, slug);
CREATE UNIQUE INDEX jb_synonyms_pkey ON jobersity.jb_synonyms USING btree (es);
CREATE UNIQUE INDEX px_adzuna_queue_pkey ON jobersity.px_adzuna_queue USING btree (country, what, where_);
CREATE INDEX px_jobs_lite_pa ON jobersity.px_jobs_lite USING btree (pa DESC);
CREATE UNIQUE INDEX px_jobs_lite_pkey ON jobersity.px_jobs_lite USING btree (id);
CREATE INDEX px_jobs_lite_w ON jobersity.px_jobs_lite USING gin (w);