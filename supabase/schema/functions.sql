-- Funciones del esquema jobersity (oykcsmextclpdnugixqz), volcado de solo lectura

CREATE OR REPLACE FUNCTION jobersity.jb_admin_ai_rerank(p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare n int;
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  perform jb_match_lead(p_id);
  update jb_matches set ai_scored=false, status = case when status='hidden' then 'found' else status end
   where lead_id=p_id and status in ('found','hidden');
  get diagnostics n = row_count;
  return n;  -- el worker las puntúa en el próximo minuto
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_ai_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'configured', jb_ai_key() is not null,
    'last4', (select v from jb_secrets where k='anthropic_key_meta'),
    'updated_at', (select updated_at from jb_secrets where k='anthropic_key_meta'),
    'pending', (select count(*) from jb_ai_queue where status in ('pending','running')),
    'errors', (select count(*) from jb_ai_queue where status='error'),
    'cv_done', (select count(*) from jb_ai_queue where status='done'),
    'calls_24h', (select count(*) from jb_ai_log where kind='call' and at > now() - interval '24 hours'),
    'tokens_24h', (select coalesce(sum(input_tokens + output_tokens),0) from jb_ai_log where kind='call' and at > now() - interval '24 hours'),
    'last_error', (select error from jb_ai_log where not ok order by at desc limit 1),
    'last_error_at', (select at from jb_ai_log where not ok order by at desc limit 1));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_apply_mark(p_id bigint, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare mid bigint;
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  if p_status not in ('applied','skipped','queued') then raise exception 'bad status'; end if;
  update jb_applications set status=p_status, applied_at = case when p_status='applied' then now() else applied_at end,
    error = case when p_status='queued' then null else error end
   where id=p_id returning match_id into mid;
  if p_status='applied' then update jb_matches set status='applied', updated_at=now() where id=mid and status='found'; end if;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_apply_queue()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'counts', (select coalesce(jsonb_object_agg(status, c), '{}') from (select status, count(*) c from jb_applications group by 1) x),
    'items', coalesce((select jsonb_agg(row_to_json(x) order by x.score desc nulls last, x.id) from (
      select ap.id, ap.status, ap.letter, ap.answers, ap.error, ap.created_at, ap.ready_at, ap.applied_at,
             ap.lead_id, l.email, l.name, l.whatsapp, l.cv_path, l.linkedin_url, coalesce(m.score, ap.score) score, jb.title, jb.company, jb.location, jb.url, (ap.cv_json is not null) has_cv, ap.cv_token, ap.cv_error, (l.cv_master is not null) has_master
      from jb_applications ap join jb_leads l on l.id=ap.lead_id left join jb_matches m on m.id=ap.match_id join jb_jobs jb on jb.id=ap.job_id
      where ap.status in ('queued','ready','error') or coalesce(ap.applied_at, ap.created_at) > now() - interval '14 days'
      order by ap.id desc limit 300) x), '[]'));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_b2b()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  return coalesce((select jsonb_agg(to_jsonb(b) order by b.id desc) from jb_b2b b), '[]'::jsonb);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_delete_lead(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  delete from jb_leads where id=p_id;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_email_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object('configured', jb_email_key() is not null, 'last4', (select v from jb_secrets where k='resend_key_meta'),
    'sent_24h', (select count(*) from jb_email_log where ok and at > now() - interval '24 hours'),
    'sent_total', (select count(*) from jb_email_log where ok),
    'last_error', (select error from jb_email_log where not ok order by at desc limit 1),
    'last_error_at', (select at from jb_email_log where not ok order by at desc limit 1),
    'opted_out', (select count(*) from jb_leads where email_opt_out));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_exists()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select exists (select 1 from jb_settings where k='admin_uid')
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_fetch_jobs()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jb_fetch_jobs();
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_funnel(p_days integer DEFAULT 14)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  return (select coalesce(jsonb_agg(x order by x->>'day' desc), '[]'::jsonb) from (
    select jsonb_build_object('day', d::date,
      'visits', (select count(distinct lead_id) from jb_events where name='view_home' and at::date=d::date),
      'demo', (select count(distinct lead_id) from jb_events where name='demo_search' and at::date=d::date),
      'cv', (select count(distinct lead_id) from jb_events where name in ('cv_upload','linkedin') and at::date=d::date),
      'email', (select count(distinct lead_id) from jb_events where name='step_email' and at::date=d::date),
      'done', (select count(distinct lead_id) from jb_events where name='signup_done' and at::date=d::date),
      'pro_click', (select count(distinct lead_id) from jb_events where name='pro_click' and at::date=d::date),
      'panel', (select count(distinct lead_id) from jb_events where name='view_panel' and at::date=d::date),
      'ai_tool', (select count(*) from jb_events where name='ai_tool' and at::date=d::date),
      'seo', (select count(*) from jb_events where name in ('view_seo','view_job') and at::date=d::date)) x
    from generate_series(now() - (greatest(p_days,1)-1) * interval '1 day', now(), interval '1 day') d) s);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_jobs_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'total', (select count(*) from jb_jobs where (posted_at > now() - interval '35 days' or (source in ('greenhouse','lever','ashby','recruitee','workable','smartrecruiters') and posted_at > now() - interval '120 days'))),
    'spain', (select count(*) from jb_jobs where (posted_at > now() - interval '35 days' or (source in ('greenhouse','lever','ashby','recruitee','workable','smartrecruiters') and posted_at > now() - interval '120 days')) and location ~* '(spain|españa|espana|madrid|barcelona|valencia|sevilla|málaga|malaga|bilbao)'),
    'by_source', (select jsonb_object_agg(source, n) from (select source, count(*) n from jb_jobs where (posted_at > now() - interval '35 days' or (source in ('greenhouse','lever','ashby','recruitee','workable','smartrecruiters') and posted_at > now() - interval '120 days')) group by 1) s),
    'companies_ok', (select count(*) from jb_sources where status='ok'),
    'companies_pending', (select count(*) from jb_sources where status='new'),
    'adzuna', (jb_adzuna_creds())[1] is not null, 'adzuna_last4', (select v from jb_secrets where k='adzuna_meta'),
    'adzuna_today', (select coalesce(v::int,0) from jb_settings where k='adzuna_calls_' || to_char(now(),'YYYYMMDD')),
    'adzuna_jobs', (select count(*) from jb_jobs where source='adzuna'),
    'adzuna_error', (select error from jb_ai_log where kind='adzuna' and not ok and at > now() - interval '2 days' order by at desc limit 1));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_lead_matches(p_id uuid)
 RETURNS SETOF jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return query select jsonb_build_object('id', m.id, 'score', m.score, 'reason', m.reason, 'status', m.status, 'updated_at', m.updated_at,
     'title', j.title, 'company', j.company, 'location', j.location, 'remote', j.remote, 'url', j.url, 'source', j.source, 'posted_at', j.posted_at, 'feedback', m.user_feedback, 'job_lang', j.lang, 'ai', m.ai_scored, 'emailed_at', m.emailed_at)
   from jb_matches m join jb_jobs j on j.id=m.job_id where m.lead_id=p_id order by (m.user_feedback='like') desc nulls last, m.score desc, j.posted_at desc limit 200;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_leads()
 RETURNS SETOF jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return query
    select to_jsonb(l) || jsonb_build_object(
      'eff_langs', to_jsonb(jb_lead_langs(l.id)), 'likes', (select count(*) from jb_matches m where m.lead_id=l.id and m.user_feedback='like'), 'dislikes', (select count(*) from jb_matches m where m.lead_id=l.id and m.user_feedback='dislike'), 'emails_sent', (select count(*) from jb_email_log e where e.lead_id=l.id and e.ok), 'matches', (select count(*) from jb_matches m where m.lead_id=l.id),
      'applied', (select count(*) from jb_matches m where m.lead_id=l.id and m.status in ('applied','interview','offer')),
      'interviews', (select count(*) from jb_matches m where m.lead_id=l.id and m.status in ('interview','offer')))
    from jb_leads l order by l.created_at desc limit 5000;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_linkedin_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object('configured', jb_apify_key() is not null, 'last4', (select v from jb_secrets where k = 'apify_key_meta'), 'today', (select count(*) from jb_li_fetch where created_at > now() - interval '1 day' and status in ('queued','done')), 'month', (select count(*) from jb_li_fetch where created_at > date_trunc('month', now()) and status in ('queued','done')), 'month_usd', (select coalesce(sum(cost_usd), 0) from jb_li_fetch where created_at > date_trunc('month', now())), 'daily_cap', (select v from jb_settings where k = 'li_daily_cap'), 'monthly_cap', (select v from jb_settings where k = 'li_monthly_cap'), 'by_status', (select coalesce(jsonb_object_agg(status, c), '{}') from (select status, count(*) c from jb_li_fetch where created_at > now() - interval '30 days' group by 1) x));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_rematch(p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jb_match_lead(p_id);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_robot()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object('token', (select v from jb_secrets where k='robot_token'),
    'last_run', (select max(robot_at) from jb_applications),
    'sent_24h', (select count(*) from jb_applications where sent_by='robot' and applied_at > now() - interval '24 hours'),
    'sent_total', (select count(*) from jb_applications where sent_by='robot'),
    'to_human', (select count(*) from jb_applications where status='ready' and robot_tries > 0));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_set_adzuna(p_app_id text, p_app_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare n int;
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  if coalesce(trim(p_app_id),'') !~ '^[A-Za-z0-9]{4,40}$' or coalesce(trim(p_app_key),'') !~ '^[A-Za-z0-9]{10,80}$' then raise exception 'Revisa el Application ID y la Application Key de Adzuna'; end if;
  delete from vault.secrets where name in ('jb_adzuna_id','jb_adzuna_key');
  perform vault.create_secret(trim(p_app_id), 'jb_adzuna_id', 'Adzuna app_id');
  perform vault.create_secret(trim(p_app_key), 'jb_adzuna_key', 'Adzuna app_key');
  insert into jb_secrets(k, v) values ('adzuna_meta', right(trim(p_app_key), 4)) on conflict (k) do update set v=excluded.v, updated_at=now();
  n := jb_adzuna_search('es', null, 'Madrid', 1);
  return jsonb_build_object('ok', true, 'jobs', n);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_set_ai_key(p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'vault'
AS $function$
declare txt text;
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  if p_key is null or trim(p_key) !~ '^sk-ant-' then raise exception 'La clave debe empezar por sk-ant-'; end if;
  delete from vault.secrets where name='jb_anthropic_key';
  perform vault.create_secret(trim(p_key), 'jb_anthropic_key', 'Claude API key de Jobersity');
  delete from jb_secrets where k='anthropic_key';
  insert into jb_secrets(k, v) values ('anthropic_key_meta', right(trim(p_key), 4)) on conflict (k) do update set v=excluded.v, updated_at=now();
  txt := jb_claude('Responde solo: OK', jsonb_build_array(jsonb_build_object('type','text','text','ping')), 5);
  return jsonb_build_object('ok', true, 'reply', txt);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_set_apify_key(p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  if p_key is null or trim(p_key) !~ '^apify_api_' then raise exception 'La clave de Apify debe empezar por apify_api_'; end if;
  delete from vault.secrets where name = 'jb_apify_token';
  perform vault.create_secret(trim(p_key), 'jb_apify_token', 'Apify API token de Jobersity');
  insert into jb_secrets(k, v) values ('apify_key_meta', right(trim(p_key), 4)) on conflict (k) do update set v = excluded.v, updated_at = now();
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_set_email_key(p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare r extensions.http_response;
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  if p_key is null or trim(p_key) !~ '^re_' then raise exception 'La clave de Resend debe empezar por re_'; end if;
  delete from vault.secrets where name='jb_resend_key';
  perform vault.create_secret(trim(p_key), 'jb_resend_key', 'Resend API key de Jobersity');
  insert into jb_secrets(k, v) values ('resend_key_meta', right(trim(p_key), 4)) on conflict (k) do update set v=excluded.v, updated_at=now();
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_set_match(p_match bigint, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  if p_status not in ('found','applied','interview','offer','rejected','hidden') then raise exception 'bad status'; end if;
  update jb_matches set status=p_status, updated_at=now() where id=p_match;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_setup(p_code text, p_password text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions', 'auth'
AS $function$
declare em text; uid uuid; h text; exp timestamptz;
begin
  select v into h from jb_settings where k='admin_setup_code_hash';
  select v::timestamptz into exp from jb_settings where k='admin_setup_code_exp';
  if h is null or exp < now() or encode(extensions.digest(upper(trim(coalesce(p_code,''))), 'sha256'), 'hex') <> h then
    perform pg_sleep(1);
    raise exception 'Código de activación incorrecto o caducado';
  end if;
  if length(coalesce(p_password,'')) < 10 then raise exception 'Mínimo 10 caracteres'; end if;
  select lower(v) into em from jb_settings where k='admin_email';
  select id into uid from auth.users where lower(email) = em;
  if uid is null then
    uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token, phone_change, phone_change_token)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em, extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text, 'email', jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true), now(), now(), now());
  else
    update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = uid;
  end if;
  insert into jb_settings(k, v) values ('admin_uid', uid::text) on conflict (k) do update set v = excluded.v;
  delete from jb_settings where k in ('admin_setup_code_hash', 'admin_setup_code_exp');  -- un solo uso
  return true;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_stats()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare r jsonb;
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'leads', (select count(*) from jb_leads),
    'with_email', (select count(*) from jb_leads where email is not null),
    'with_whatsapp', (select count(*) from jb_leads where whatsapp is not null),
    'with_cv', (select count(*) from jb_leads where cv_path is not null),
    'with_linkedin', (select count(*) from jb_leads where linkedin_url is not null),
    'completed', (select count(*) from jb_leads where last_step='done'),
    'pro_interest', (select count(*) from jb_leads where plan in ('pro','pro_interest','pro_checkout') or pro_clicked_at is not null),
    'paid', (select count(*) from jb_leads where paid_at is not null),
    'today', (select count(*) from jb_leads where created_at > now() - interval '24 hours'),
    'week', (select count(*) from jb_leads where created_at > now() - interval '7 days'),
    'jobs', (select count(*) from jb_jobs),
    'matches', (select count(*) from jb_matches),
    'applied', (select count(*) from jb_matches where status in ('applied','interview','offer')),
    'interviews', (select count(*) from jb_matches where status in ('interview','offer')),
    'funnel', (select coalesce(jsonb_object_agg(coalesce(last_step,'?'), n),'{}') from (select last_step, count(*) n from jb_leads group by 1) f),
    'countries', (select coalesce(jsonb_object_agg(coalesce(country,'?'), n),'{}') from (select country, count(*) n from jb_leads group by 1 order by 2 desc limit 12) c),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'n', n) order by d),'[]') from (select date_trunc('day', created_at)::date d, count(*) n from jb_leads where created_at > now() - interval '30 days' group by 1) x)
  ) into r;
  return r;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_admin_update_lead(p_id uuid, p jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if not jb_is_admin() then raise exception 'forbidden'; end if;
  update jb_leads set
    admin_notes = case when p ? 'admin_notes' then p->>'admin_notes' else admin_notes end,
    plan = case when p ? 'plan' then p->>'plan' else plan end,
    paid_at = case when p ? 'paid' then (case when (p->>'paid')::boolean then coalesce(paid_at, now()) else null end) else paid_at end,
    payment_ref = case when p ? 'payment_ref' then p->>'payment_ref' else payment_ref end,
    target_role = case when p ? 'target_role' then p->>'target_role' else target_role end,
    name = case when p ? 'name' then p->>'name' else name end,
    updated_at = now()
  where id = p_id;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_adzuna_cc(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case when lower(p) in ('gb','us','at','au','be','br','ca','ch','de','es','fr','in','it','mx','nl','nz','pl','sg','za') then lower(p) end
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_adzuna_creds()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select array[(select decrypted_secret from vault.decrypted_secrets where name='jb_adzuna_id' order by created_at desc limit 1),
               (select decrypted_secret from vault.decrypted_secrets where name='jb_adzuna_key' order by created_at desc limit 1)] $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_adzuna_plan(p_budget integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare provs text[] := array['A Coruña','Álava','Albacete','Alicante','Almería','Asturias','Ávila','Badajoz','Baleares','Barcelona','Burgos','Cáceres','Cádiz','Cantabria','Castellón','Ciudad Real','Córdoba','Cuenca','Girona','Granada','Guadalajara','Guipúzcoa','Huelva','Huesca','Jaén','La Rioja','Las Palmas','León','Lleida','Lugo','Madrid','Málaga','Murcia','Navarra','Ourense','Palencia','Pontevedra','Salamanca','Santa Cruz de Tenerife','Segovia','Sevilla','Soria','Tarragona','Teruel','Toledo','Valencia','Valladolid','Vizcaya','Zamora','Zaragoza','Ceuta','Melilla'];
  items jsonb := '[]'; d int := extract(doy from now())::int; i int; q record; tw numeric; cr record;
begin
  create temp table if not exists _lq(cc text, what text, city text) on commit drop;
  truncate _lq;
  insert into _lq
    select coalesce(jb_adzuna_cc(jb_place_cc(x.city, l.country)), jb_adzuna_cc(l.country), 'es'),
           lower(trim(coalesce(nullif(trim(l.target_role),''), l.profile->'roles'->>0))),
           case when exists (select 1 from jb_country_names n where n.name = jb_place_norm(x.city)) then null else nullif(trim(x.city),'') end
    from jb_leads l
    left join lateral (select t.v city from regexp_split_to_table(case when coalesce(l.work_mode,'both') <> 'remote' then coalesce(l.cities,'') else '' end, ',') t(v) where trim(t.v) <> '' limit 2) x on true
    where l.email is not null and l.email not like '%@jobersity.com' and coalesce(nullif(trim(l.target_role),''), l.profile->'roles'->>0, '') <> ''
      and not l.email_opt_out and (l.created_at > now() - interval '60 days' or l.panel_seen_at > now() - interval '30 days');
  select count(*) into tw from _lq;
  -- 1) lo que buscan los usuarios (puesto x lugar), páginas 2+ ; máx 4 páginas por búsqueda
  for q in select l2.cc, l2.what, l2.city, count(*) w from _lq l2 group by 1,2,3 loop
    for i in 2 .. 1 + least(4, greatest(1, round(q.w / greatest(tw,1) * 16)::int)) loop
      items := items || jsonb_build_object('cc', q.cc, 'what', q.what, 'city', q.city, 'page', i);
    end loop;
  end loop;
  -- 2) España: 10 páginas de lo más nuevo + 15 provincias al día (todas cada 3-4 días)
  for i in 1 .. 10 loop items := items || jsonb_build_object('cc','es','what',null,'city',null,'page',i); end loop;
  for i in 0 .. 14 loop items := items || jsonb_build_object('cc','es','what',null,'city', provs[1 + ((d * 15 + i) % cardinality(provs))],'page',1); end loop;
  -- 3) lo más nuevo de otros países con usuarios (máx 6 páginas por país)
  for cr in select l3.cc, count(*) w from _lq l3 where l3.cc <> 'es' group by 1 loop
    for i in 1 .. least(6, greatest(2, round(cr.w / greatest(tw,1) * 10)::int)) loop
      items := items || jsonb_build_object('cc', cr.cc, 'what', null, 'city', null, 'page', i);
    end loop;
  end loop;
  return (select jsonb_agg(e order by (e->>'page')::int, case when e->>'what' is not null then 0 else 1 end) from jsonb_array_elements(items) e);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_adzuna_search(p_country text, p_what text, p_where text, p_page integer DEFAULT 1)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare c text[] := jb_adzuna_creds(); used int; resp extensions.http_response; j jsonb; n int := 0; ck text := 'adzuna_calls_' || to_char(now(), 'YYYYMMDD'); url text;
begin
  if c[1] is null or c[2] is null then return -1; end if;
  select coalesce(v::int, 0) into used from jb_settings where jb_settings.k = ck;
  if coalesce(used,0) >= 80 then return -2; end if;
  if (select coalesce(sum(v::int),0) from jb_settings js where js.k like 'adzuna_calls_' || to_char(now(),'YYYYMM') || '%') >= 2400 then return -3; end if;
  insert into jb_settings as st (k, v) values (ck, '1') on conflict (k) do update set v = (coalesce(nullif(st.v,''),'0')::int + 1)::text;
  url := 'https://api.adzuna.com/v1/api/jobs/' || lower(p_country) || '/search/' || p_page || '?app_id=' || c[1] || '&app_key=' || c[2]
      || '&results_per_page=50&max_days_old=30&sort_by=date&content-type=application/json'
      || coalesce('&what=' || extensions.urlencode(nullif(trim(p_what),'')), '') || coalesce('&where=' || extensions.urlencode(nullif(trim(p_where),'')), '');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '12000');
  resp := extensions.http_get(url);
  if resp.status <> 200 then raise exception 'Adzuna % : %', resp.status, left(resp.content, 200); end if;
  j := resp.content::jsonb;
  insert into jb_jobs(source, ext_id, title, company, location, remote, category, job_type, salary, url, description, posted_at)
  select 'adzuna', lower(p_country) || ':' || (x->>'id'), jb_unhtml(x->>'title'), x->'company'->>'display_name',
         concat_ws(', ', x->'location'->>'display_name', case lower(p_country) when 'es' then 'Spain' when 'mx' then 'Mexico' when 'gb' then 'United Kingdom' when 'us' then 'United States' when 'de' then 'Germany' when 'fr' then 'France' when 'it' then 'Italy' when 'nl' then 'Netherlands' when 'br' then 'Brazil' when 'pl' then 'Poland' when 'at' then 'Austria' when 'be' then 'Belgium' when 'ch' then 'Switzerland' when 'ca' then 'Canada' when 'au' then 'Australia' else null end),
         coalesce(x->>'title','') || ' ' || coalesce(x->>'description','') ~* '(remote|remoto|teletrabajo|en remoto|home office|homeoffice)',
         x->'category'->>'label', concat_ws(' ', x->>'contract_time', x->>'contract_type'),
         case when (x->>'salary_min') is not null and coalesce((x->>'salary_is_predicted')::text,'0') in ('0','false') then concat(round((x->>'salary_min')::numeric), '-', round(coalesce((x->>'salary_max')::numeric,(x->>'salary_min')::numeric)), case lower(p_country) when 'gb' then ' GBP' when 'us' then ' USD' when 'mx' then ' MXN' when 'br' then ' BRL' else ' EUR' end, '/año') end,
         x->>'redirect_url', jb_unhtml(x->>'description'), (x->>'created')::timestamptz
  from jsonb_array_elements(coalesce(j->'results','[]')) x
  on conflict (source, ext_id) do update set title=excluded.title, fetched_at=now();
  get diagnostics n = row_count;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_adzuna_worker()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare l record; cc text; role text; city text; n int := 0; r int; t0 timestamptz := clock_timestamp(); leads int := 0; used int;
  dk text := to_char(now(),'YYYYMMDD'); plan jsonb; pos int; it jsonb; active int;
begin
  if (jb_adzuna_creds())[1] is null then return jsonb_build_object('skip','sin clave'); end if;
  -- 1) cada usuario: puesto x ciudad (página 1) cada 24 h
  for l in select * from jb_leads where email is not null and email not like '%@jobersity.com' and not email_opt_out and (adzuna_at is null or adzuna_at < now() - interval '24 hours')
           and coalesce(target_role, profile->'roles'->>0, '') <> '' order by adzuna_at nulls first limit 4 loop
    exit when clock_timestamp() - t0 > interval '25 seconds';
    cc := lower(coalesce(l.country,'es'));
    if cc not in ('gb','us','at','au','be','br','ca','ch','de','es','fr','in','it','mx','nl','nz','pl','sg','za') then cc := 'es'; end if;
    role := coalesce(nullif(trim(l.target_role),''), l.profile->'roles'->>0);
    begin
      if coalesce(l.work_mode,'both') <> 'remote' and coalesce(l.cities,'') <> '' then
        foreach city in array (select array_agg(trim(c)) from (select c from regexp_split_to_table(l.cities, ',') c where trim(c) <> '' limit 2) s) loop
          r := jb_adzuna_search(coalesce(jb_adzuna_cc(jb_place_cc(city, l.country)), cc), role, case when exists (select 1 from jb_country_names cn where cn.name = jb_place_norm(city)) then null else city end, 1); if r > 0 then n := n + r; end if;
        end loop;
      end if;
      r := jb_adzuna_search(cc, role, null, 1); if r > 0 then n := n + r; end if;
      if l.profile->'roles'->>1 is not null then r := jb_adzuna_search(cc, l.profile->'roles'->>1, null, 1); if r > 0 then n := n + r; end if; end if;
    exception when others then insert into jb_ai_log(kind, lead_id, ok, error) values ('adzuna', l.id, false, left(sqlerrm, 400)); end;
    update jb_leads set adzuna_at = now(), rematch_at = coalesce(rematch_at, now()) where id = l.id;
    leads := leads + 1;
  end loop;
  -- 2) resto del cupo: plan del día proporcional a la demanda (se calcula una vez al día)
  select v::jsonb into plan from jb_settings where k = 'adzuna_plan_' || dk;
  if plan is null then
    select count(*) into active from jb_leads where email is not null and not email_opt_out and (created_at > now() - interval '60 days' or panel_seen_at > now() - interval '30 days');
    plan := jb_adzuna_plan(greatest(20, 78 - 3 * coalesce(active,0)));
    insert into jb_settings(k, v) values ('adzuna_plan_' || dk, plan::text), ('adzuna_pos_' || dk, '0') on conflict (k) do nothing;
  end if;
  select coalesce(v::int,0) into pos from jb_settings where k = 'adzuna_pos_' || dk;
  select coalesce(v::int,0) into used from jb_settings where k = 'adzuna_calls_' || dk;
  while coalesce(used,0) < 78 and pos < jsonb_array_length(plan) and clock_timestamp() - t0 < interval '45 seconds' loop
    it := plan->pos; pos := pos + 1;
    begin
      r := jb_adzuna_search(it->>'cc', it->>'what', it->>'city', (it->>'page')::int);
      exit when r < 0;
      n := n + r;
    exception when others then insert into jb_ai_log(kind, ok, error) values ('adzuna', false, left(sqlerrm, 400)); exit; end;
    insert into jb_settings(k, v) values ('adzuna_pos_' || dk, pos::text) on conflict (k) do update set v = excluded.v;
    used := coalesce(used,0) + 1;
  end loop;
  -- 3) si el plan se acabó y queda cupo: ronda diaria por los principales países de Adzuna (lo más nuevo).
  --    En países de habla no inglesa se buscan ofertas que piden inglés (las que nuestros usuarios pueden hacer).
  declare ctrs text[] := array['gb','ca','au','fr','nl','de','ie','ch','be','at','it','pl','nz','sg','in','za','mx','br'];
          noneng text[] := array['fr','nl','de','ch','be','at','it','pl','br']; ex int; c2 text; k2 int;
  begin
    ctrs := array(select x from unnest(ctrs) x where x in ('gb','us','at','au','be','br','ca','ch','de','es','fr','in','it','mx','nl','nz','pl','sg','za'));
    select coalesce(v::int, 0) into ex from jb_settings where k = 'adzuna_extra_' || dk;
    ex := coalesce(ex, 0);
    while coalesce(used,0) < 78 and pos >= jsonb_array_length(plan) and ex < 120 and clock_timestamp() - t0 < interval '50 seconds' loop
      -- el país de arranque rota cada día para que todos reciban también páginas 2
      k2 := (ex + extract(doy from now())::int) % cardinality(ctrs);
      c2 := ctrs[1 + k2];
      ex := ex + 1;
      begin
        r := jb_adzuna_search(c2, case when c2 = any(noneng) then 'english' end, null, 1 + ((ex - 1) / cardinality(ctrs))::int);
        exit when r < 0;
        n := n + r;
      exception when others then insert into jb_ai_log(kind, ok, error) values ('adzuna', false, left(sqlerrm, 400)); exit; end;
      insert into jb_settings(k, v) values ('adzuna_extra_' || dk, ex::text) on conflict (k) do update set v = excluded.v;
      used := coalesce(used,0) + 1;
    end loop;
  end;
  -- cuando entran ofertas nuevas, recalcular a todos en segundo plano
  if n > 0 then update jb_leads set rematch_at = now() where rematch_at is null and email is not null and (target_role is not null or profile is not null); end if;
  return jsonb_build_object('leads', leads, 'jobs', n, 'plan_pos', pos, 'plan_len', jsonb_array_length(plan));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_ai_ask(p_id uuid, p_kind text, p_match bigint DEFAULT NULL::bigint, p_refresh boolean DEFAULT false, p_extra jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare l jb_leads; d jb_ai_docs; k text; jb record; sys text; payload jsonb; rid bigint; lng text; lim int; used int; prof jsonb;
begin
  if p_kind not in ('prep','negotiate','linkedin','followup','tailor','score','answer') then return jsonb_build_object('error','kind'); end if;
  select * into l from jb_leads where id = p_id;
  if not found then return jsonb_build_object('error','lead'); end if;
  if p_kind not in ('score') and p_match is null then return jsonb_build_object('error','match'); end if;
  if p_kind = 'answer' and (coalesce(length(p_extra->>'answer'),0) < 3 or length(p_extra->>'answer') > 4000 or coalesce(length(p_extra->>'question'),0) < 3) then return jsonb_build_object('error','input'); end if;
  if not p_refresh and p_kind <> 'answer' then
    select * into d from jb_ai_docs where lead_id=p_id and kind=p_kind and match_id is not distinct from p_match and status in ('done','pending') and created_at > now() - interval '2 hours' * case when status='pending' then 1 else 500 end order by id desc limit 1;
    if found then return jsonb_build_object('id', d.id, 'status', d.status, 'content', d.content); end if;
  end if;
  lim := case when l.paid_at is not null then 80 else 12 end;
  select count(*) into used from jb_ai_docs where lead_id=p_id and created_at > now() - interval '24 hours';
  if used >= lim then return jsonb_build_object('error','limit','limit',lim); end if;
  k := jb_ai_key();
  if k is null then return jsonb_build_object('error','nokey'); end if;
  prof := coalesce(l.profile,'{}'::jsonb) - 'parsed_at' - 'roles_text' - 'skills_text';
  if p_kind = 'score' and l.profile is null then return jsonb_build_object('error','need_cv'); end if;
  if p_match is not null then
    select j.title, j.company, j.location, j.salary, j.lang, left(coalesce(j.description,''),6000) descr into jb
      from jb_matches m join jb_jobs j on j.id=m.job_id where m.id=p_match and m.lead_id=p_id;
    if not found then return jsonb_build_object('error','match'); end if;
  end if;
  lng := case when coalesce(l.lang,'es') like 'en%' then 'English' else 'Spanish (Spain)' end;
  sys := 'You are Jobersity''s career assistant. Write ALL text in ' || lng || '. Use ONLY facts present in the candidate profile and the job posting; never invent achievements, tools, numbers, company facts or salaries. If data is missing, say so briefly. Be concise: keep every field short and to the point. Return ONLY a valid JSON object, no markdown. ';
  sys := sys || case p_kind
    when 'prep' then 'Task: interview preparation for this job. JSON keys: "role_summary" (2 sentences on what the role really needs, from the posting), "likely_questions" (array of 8 objects {"q": question, "tip": how THIS candidate should answer using their real experience, 1-2 sentences}), "stories" (array of 3 short STAR story prompts the candidate should prepare, based on their profile), "questions_to_ask" (array of 4 smart questions to ask the interviewer), "watch_out" (array of 2-3 gaps between profile and posting and how to address them honestly).'
    when 'negotiate' then 'Task: salary negotiation guide for this job. JSON keys: "known" (what the posting says about pay, or null), "approach" (3-4 sentences of strategy), "script" (array of 4 exact phrases the candidate can say, in order), "leverage" (array of 3 real strengths from the profile to justify a higher offer), "beyond_salary" (array of 4 other things to negotiate), "avoid" (array of 3 mistakes). Do not invent salary figures; if the posting has none, tell the candidate to research the range for the role and city.'
    when 'linkedin' then 'Task: LinkedIn outreach to the recruiter or hiring manager for this job. JSON keys: "who" (which job title to look for at the company on LinkedIn and how to search it, 1-2 sentences), "connection_note" (max 280 characters, personal, mentions the role), "message" (follow-up message after they accept, 60-90 words), "search_query" (a short LinkedIn people search string).'
    when 'followup' then 'Task: polite follow-up email 5-7 days after applying with no answer. JSON keys: "subject", "email" (70-110 words, first person, references the role and one real strength), "second" (a shorter second follow-up for 10 days later, 40-60 words).'
    when 'tailor' then 'Task: tailor the candidate''s CV to this job, without inventing anything. JSON keys: "headline" (one line), "summary" (3-4 sentences aimed at this job), "bullets" (array of 5-6 CV bullet points rewritten from REAL experience in the profile, emphasising what the posting asks for), "keywords" (array of posting keywords the candidate genuinely matches and should include), "missing" (array of posting requirements not evidenced in the profile — do not add them to the CV).'
    when 'answer' then 'Task: you are the interviewer for this job in a mock interview. Evaluate the candidate''s spoken/typed answer to the question, honestly and kindly. JSON keys: "score" (integer 1-10), "verdict" (one sentence), "good" (array of 1-3 things that worked), "improve" (array of 2-3 concrete fixes), "better_answer" (a stronger version of THEIR answer, 60-120 words, first person, using only facts they said or that appear in their profile), "follow_up" (one follow-up question a real interviewer would ask next).'
    else 'Task: score this CV/profile for getting interviews in today''s market, honestly. JSON keys: "score" (integer 0-100), "verdict" (one sentence), "strengths" (array of 3), "fixes" (array of 5 objects {"fix": concrete change, "why": impact on interviews}), "linkedin_headline" (improved, max 200 chars), "summary_rewrite" (improved About/summary, 50-80 words, only real facts), "best_roles" (array of 3-5 job titles this person should target).'
  end;
  payload := jsonb_build_object('candidate', jsonb_build_object('name', l.name, 'target_role', l.target_role, 'seniority', l.seniority, 'cities', l.cities, 'profile', prof));
  if p_match is not null then
    payload := payload || jsonb_build_object('job', jsonb_build_object('title', jb.title, 'company', jb.company, 'location', jb.location, 'salary', jb.salary, 'description', jb.descr));
  end if;
  if p_kind = 'answer' then
    payload := payload || jsonb_build_object('question', left(p_extra->>'question',500), 'candidate_answer', left(p_extra->>'answer',4000));
  end if;
  select net.http_post(
    url := jb_claude_target()->>'url',
    body := jsonb_build_object('model','claude-haiku-4-5-20251001','max_tokens',4000,'system',sys,
              'messages', jsonb_build_array(jsonb_build_object('role','user','content', payload::text))),
    headers := jb_claude_target()->'headers',
    timeout_milliseconds := 60000) into rid;
  insert into jb_ai_docs(lead_id, match_id, kind, status, req_id) values (p_id, p_match, p_kind, 'pending', rid) returning * into d;
  return jsonb_build_object('id', d.id, 'status', 'pending');
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_ai_get(p_id uuid, p_doc bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare d jb_ai_docs; r record; txt text; j jsonb;
begin
  select * into d from jb_ai_docs where id=p_doc and lead_id=p_id;
  if not found then return jsonb_build_object('error','doc'); end if;
  if d.status <> 'pending' then return jsonb_build_object('id', d.id, 'status', d.status, 'content', d.content, 'error', d.error); end if;
  select status_code, content, error_msg, timed_out into r from net._http_response where id = d.req_id;
  if not found then
    if d.created_at < now() - interval '3 minutes' then
      update jb_ai_docs set status='error', error='timeout' where id=d.id;
      return jsonb_build_object('id', d.id, 'status','error','error','timeout');
    end if;
    return jsonb_build_object('id', d.id, 'status','pending');
  end if;
  if r.status_code is distinct from 200 then
    update jb_ai_docs set status='error', error=left(coalesce(r.error_msg, r.content, 'http'),300), done_at=now() where id=d.id;
    insert into jb_ai_log(kind, lead_id, ok, error) values ('tool_'||d.kind, p_id, false, left(coalesce(r.error_msg, r.content,''),300));
    return jsonb_build_object('id', d.id, 'status','error');
  end if;
  begin
    select string_agg(c->>'text','') into txt from jsonb_array_elements((r.content::jsonb)->'content') c where c->>'type'='text';
    j := substring(txt from '\{.*\}')::jsonb;
    update jb_ai_docs set status='done', content=j, done_at=now() where id=d.id;
    insert into jb_ai_log(kind, lead_id, ok, input_tokens, output_tokens) values ('tool_'||d.kind, p_id, true, ((r.content::jsonb)->'usage'->>'input_tokens')::int, ((r.content::jsonb)->'usage'->>'output_tokens')::int);
    return jsonb_build_object('id', d.id, 'status','done','content', j);
  exception when others then
    update jb_ai_docs set status='error', error=left(sqlerrm,300), done_at=now() where id=d.id;
    return jsonb_build_object('id', d.id, 'status','error');
  end;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_ai_key()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity', 'vault'
AS $function$
  select coalesce((select decrypted_secret from vault.decrypted_secrets where name='jb_anthropic_key' order by created_at desc limit 1), (select decrypted_secret from vault.decrypted_secrets where name='jb_claude_proxy_secret' order by created_at desc limit 1))
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_ai_parse_cv(p_q bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare q jb_ai_queue; l jb_leads; content jsonb; txt text; prof jsonb;
begin
  select * into q from jb_ai_queue where id=p_q;
  select * into l from jb_leads where id=q.lead_id;
  if q.media_type = 'application/pdf' then
    content := jsonb_build_array(
      jsonb_build_object('type','document','source', jsonb_build_object('type','base64','media_type','application/pdf','data', q.data_b64)),
      jsonb_build_object('type','text','text','Analiza este CV.'));
  else
    content := jsonb_build_array(jsonb_build_object('type','text','text', 'Analiza este CV:' || chr(10) || left(convert_from(decode(q.data_b64,'base64'),'UTF8'), 40000)));
  end if;
  txt := jb_claude(
    'Eres el agente de empleo de Jobersity. Lees CVs y devuelves SOLO un objeto JSON válido, sin texto alrededor, con estas claves: '
    || '"name" (nombre completo o null), "headline" (titular profesional corto, en el idioma del CV), '
    || '"roles" (array de 3 a 6 títulos de puesto EN INGLÉS a los que esta persona debería aplicar, del más al menos encajado), '
    || '"skills" (array de hasta 15 habilidades clave, en inglés), "seniority" (uno de: Junior, Intermedio, Senior, Manager), '
    || '"years_experience" (número), "languages" (array, ej. "Spanish (native)"), "location" (ciudad/país actual o null), '
    || '"industries" (array), "summary" (2 frases en el idioma del CV que resuman su valor para un recruiter). '
    || 'No inventes nada que no esté en el CV.',
    content, 1200);
  prof := jb_json(txt);
  if prof is null or jsonb_typeof(prof) <> 'object' then raise exception 'Respuesta no es JSON: %', left(txt, 200); end if;
  update jb_leads set
    profile = prof || jsonb_build_object('parsed_at', now(),
       'roles_text', (select string_agg(x, ', ') from jsonb_array_elements_text(prof->'roles') x),
       'skills_text', (select string_agg(x, ', ') from jsonb_array_elements_text(prof->'skills') x)),
    name = coalesce(name, prof->>'name'),
    seniority = coalesce(seniority, prof->>'seniority'),
    updated_at = now()
  where id = q.lead_id;
  -- CV completo para los CV a medida (si falla, el perfil ya quedó guardado)
  begin perform jb_cv_extract(q.lead_id, content); exception when others then null; end;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_ai_rank(p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare l jb_leads; cand jsonb; txt text; res jsonb; n int := 0; lang text; who text;
begin
  select * into l from jb_leads where id=p_id;
  if not found then return 0; end if;
  select jsonb_agg(jsonb_build_object('id', m.id, 't', j.title, 'c', j.company, 'l', j.location, 'r', j.remote, 'idioma_oferta', j.lang, 'idiomas_exigidos', j.req_langs, 'tags', left(coalesce(j.tags,''),120), 'd', left(j.description, 350)) order by m.score desc)
    into cand
  from (select * from jb_matches where lead_id=p_id and status='found' and not ai_scored order by score desc limit 30) m join jb_jobs j on j.id=m.job_id;
  if cand is null then
    update jb_leads set ai_ranked_at=now() where id=p_id; return 0;
  end if;
  lang := case when coalesce(l.lang,'es') ilike 'es%' then 'español' else 'English' end;
  who := jsonb_build_object(
    'pais_del_candidato', l.country, 'idiomas_que_habla', jb_lead_langs(p_id), 'pais_del_candidato', l.country, 'idiomas_que_habla', jb_lead_langs(p_id), 'puesto_buscado', l.target_role, 'nivel', l.seniority, 'modo', l.work_mode, 'ciudades', l.cities,
    'perfil', coalesce(l.profile - 'parsed_at' - 'roles_text' - 'skills_text', '{}'::jsonb))::text;
  txt := jb_claude(
    'Eres el agente de empleo de Jobersity. Evalúas lo bien que encaja cada oferta con un candidato. '
    || 'Devuelve SOLO un array JSON: [{"id": <id>, "score": 0-100, "reason": "<máx 12 palabras en ' || lang || ', hablando de tú al candidato (nunca en tercera persona ni con su nombre), concreto>"}]. '
    || 'Criterios: puesto y funciones (lo más importante), nivel de experiencia, habilidades, idioma probable, ubicación/remoto según sus preferencias. '
    || 'Sé exigente: 80+ solo si de verdad le llamarían a entrevista; menos de 40 si no tiene sentido que aplique. Regla dura de idioma: si la oferta está escrita o exige un idioma que el candidato no habla, la puntuación máxima es 15. Regla dura de ubicación: si la oferta solo admite gente de países o regiones donde el candidato no vive ni puede trabajar (por ejemplo, solo Brasil, India, México o EE. UU. para alguien en España), la puntuación máxima es 25. Si es remota para Europa, EMEA o todo el mundo y el candidato vive en Europa, no penalices la ubicación. Regla dura de idioma: si la oferta está escrita o exige un idioma que el candidato no habla, la puntuación máxima es 15. Regla dura de ubicación: si la oferta solo admite gente de países o regiones donde el candidato no vive ni puede trabajar (por ejemplo, solo Brasil, India, México o EE. UU. para alguien en España), la puntuación máxima es 25. Si es remota para Europa, EMEA o todo el mundo y el candidato vive en Europa, no penalices la ubicación. Incluye todas las ofertas recibidas.',
    jsonb_build_array(jsonb_build_object('type','text','text', 'CANDIDATO: ' || who || chr(10) || 'OFERTAS: ' || cand::text)), 2500);
  res := jb_json(txt);
  if res is null or jsonb_typeof(res) <> 'array' then raise exception 'Ranking no es JSON: %', left(txt, 200); end if;
  update jb_matches m set
     score = greatest(0, least(100, (x->>'score')::int)),
     reason = left(x->>'reason', 160),
     ai_scored = true,
     status = case when (x->>'score')::int < 35 then 'hidden' else m.status end,
     updated_at = now()
  from jsonb_array_elements(res) x
  where m.id = (x->>'id')::bigint and m.lead_id = p_id;
  get diagnostics n = row_count;
  update jb_leads set ai_ranked_at = now() where id = p_id;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_ai_worker()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare q jb_ai_queue; done_cv int := 0; ranked int := 0; r record; t0 timestamptz := clock_timestamp();
begin
  if jb_ai_key() is null then return jsonb_build_object('skip','sin clave'); end if;
  for q in select * from jb_ai_queue where status='pending' and kind='cv' and attempts < 3 order by created_at limit 3 for update skip locked loop
    update jb_ai_queue set status='running', attempts=attempts+1 where id=q.id;
    begin
      perform jb_ai_parse_cv(q.id);
      update jb_ai_queue set status='done', done_at=now(), data_b64=null, error=null where id=q.id;
      perform jb_match_lead(q.lead_id);
      perform jb_ai_rank(q.lead_id);
      insert into jb_ai_log(kind, lead_id, ok) values ('cv', q.lead_id, true);
      done_cv := done_cv + 1;
    exception when others then
      update jb_ai_queue set status = case when q.attempts + 1 >= 3 then 'error' else 'pending' end, error=left(sqlerrm, 500) where id=q.id;
      insert into jb_ai_log(kind, lead_id, ok, error) values ('cv', q.lead_id, false, left(sqlerrm, 500));
    end;
    exit when clock_timestamp() - t0 > interval '40 seconds';
  end loop;
  for r in select distinct m.lead_id from jb_matches m join jb_leads l on l.id=m.lead_id
           where not m.ai_scored and m.status='found' and l.email is not null
           and not exists (select 1 from jb_ai_queue qq where qq.lead_id=m.lead_id and qq.status in ('pending','running'))
           limit 3 loop
    exit when clock_timestamp() - t0 > interval '45 seconds';
    begin
      ranked := ranked + jb_ai_rank(r.lead_id);
      insert into jb_ai_log(kind, lead_id, ok) values ('rank', r.lead_id, true);
    exception when others then
      insert into jb_ai_log(kind, lead_id, ok, error) values ('rank', r.lead_id, false, left(sqlerrm, 500));
    end;
  end loop;
  return jsonb_build_object('cv', done_cv, 'ranked', ranked);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_apify_key()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$ select jb_ai_key() $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_apply_cleanup_trg()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if new.status<>'found' or new.user_feedback='dislike' then
    update jb_applications set status='skipped', error=case when new.user_feedback='dislike' then 'el usuario la descartó' else 'ya aplicada' end
     where match_id=new.id and status in ('queued','ready','error');
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_apply_enqueue()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare n int := 0; l record; cap int; used int; added int;
begin
  for l in select * from jb_leads where apply_consent_at is not null and not coalesce(apply_paused,false) and not coalesce(email_opt_out,false) loop
    cap := case when l.paid_at is not null then coalesce((select v::int from jb_settings where k='apply_cap_pro'),200) else coalesce((select v::int from jb_settings where k='apply_cap_free'),200) end;
    select count(*) into used from jb_applications where lead_id=l.id and created_at >= date_trunc('month', now());
    if used >= cap then continue; end if;
    insert into jb_applications(lead_id, match_id, job_id, score)
      select l.id, m.id, m.job_id, m.score from jb_matches m join jb_jobs j on j.id=m.job_id
      where m.lead_id=l.id and m.score>=75 and m.status='found' and coalesce(m.user_feedback,'')<>'dislike'
        and coalesce(j.posted_at, now()) > now() - interval '45 days'
        -- suelo salarial del usuario: solo ofertas con sueldo publicado igual o superior
        and (l.min_salary_eur is null or coalesce(jb_salary_eur(j.salary, j.location),0) >= l.min_salary_eur)
        and not exists (select 1 from jb_applications a where a.match_id=m.id)
      order by (m.user_feedback='like') desc nulls last, (j.posted_at > now() - interval '3 days') desc nulls last, m.score desc, j.posted_at desc nulls last
      limit cap-used
    on conflict (match_id) do nothing;
    get diagnostics added = row_count; n := n + added;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_apply_tpl_get(p_lead uuid, p_lang text)
 RETURNS jobersity.jb_apply_tpl
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare t jb_apply_tpl; l jb_leads; txt text; j jsonb;
begin
  select * into t from jb_apply_tpl where lead_id=p_lead and lang=p_lang and created_at > now() - interval '30 days';
  if found then return t; end if;
  select * into l from jb_leads where id=p_lead;
  txt := jb_claude(
    'Eres el agente de candidaturas de Jobersity. Escribes UNA plantilla de carta reutilizable para un candidato real. '
    || 'Devuelve SOLO un JSON válido con: "letter" (100-130 palabras, idioma con código ' || p_lang || ', primera persona, usando SOLO hechos del perfil; '
    || 'incluye exactamente los marcadores {{empresa}} y {{puesto}} donde vayan el nombre de la empresa y el puesto; no inventes logros, cifras ni herramientas; sin otros marcadores), '
    || '"answers" (respuestas cortas en ese idioma a "why_company" (con {{empresa}}), "why_you", "notice_period", "salary_expectation", "work_authorization"; null si el perfil no da el dato). Importante: los "roles" del perfil son puestos a los que aspira, NO cargos que haya tenido; no digas que ha sido Head/Director de nada que el perfil no diga. "work_authorization" solo si el perfil lo dice explícitamente (no deduzcas países ni ciudades).',
    jsonb_build_array(jsonb_build_object('type','text','text', jsonb_build_object('nombre', l.name, 'puesto_buscado', l.target_role, 'nivel', l.seniority, 'ciudades', l.cities,
      'perfil', coalesce(l.profile,'{}'::jsonb) - 'parsed_at' - 'roles_text' - 'skills_text')::text)), 900);
  j := substring(txt from '\{.*\}')::jsonb;
  insert into jb_apply_tpl(lead_id, lang, letter, answers) values (p_lead, p_lang, j->>'letter', j->'answers')
  on conflict (lead_id, lang) do update set letter=excluded.letter, answers=excluded.answers, created_at=now()
  returning * into t;
  return t;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_apply_worker()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare a record; txt text; j jsonb; n int := 0; lng text; wins jsonb;
begin
  perform jb_apply_enqueue();
  if jb_ai_key() is null then return 0; end if;
  for a in select ap.id, ap.lead_id, m0.score, l.name, l.lang, l.target_role, l.seniority, l.cities, l.profile, jb.title, jb.company, jb.location, jb.lang job_lang, left(coalesce(jb.description,''), 6000) descr
           from jb_applications ap join jb_leads l on l.id=ap.lead_id join jb_jobs jb on jb.id=ap.job_id left join jb_matches m0 on m0.id=ap.match_id
           where ap.status='queued' order by m0.score desc nulls last, ap.created_at limit 40 for update of ap skip locked loop
    begin
      lng := coalesce(nullif(a.job_lang,''), a.lang, 'en');
      -- coste: solo las mejores (90 %+) y como mucho N al mes llevan carta 100 % a medida con IA; el resto usa la plantilla del usuario (0 IA)
      if coalesce(a.score,0) < 90 or (select count(*) from jb_applications x where x.lead_id=a.lead_id and x.personalized and x.created_at >= date_trunc('month', now()))
            >= coalesce((select v::int from jb_settings where k='apply_ai_per_month'),10) then
        declare t jb_apply_tpl; begin
          t := jb_apply_tpl_get(a.lead_id, lng);
          update jb_applications set status='ready', ready_at=now(), error=null, personalized=false,
            letter = replace(replace(t.letter, '{{empresa}}', coalesce(a.company, '')), '{{puesto}}', coalesce(a.title, '')),
            answers = replace(replace(t.answers::text, '{{empresa}}', coalesce(replace(a.company,'"',''), '')), '{{puesto}}', coalesce(replace(a.title,'"',''), ''))::jsonb
          where id=a.id;
        end;
        n := n + 1;
        continue;
      end if;
      -- aprendizaje: cartas de ESTE usuario que consiguieron entrevista (nunca de otros usuarios)
      select coalesce(jsonb_agg(x.letter), '[]'::jsonb) into wins from (
        select ap2.letter from jb_applications ap2 join jb_matches m2 on m2.id=ap2.match_id
        where ap2.lead_id=a.lead_id and m2.status in ('interview','offer') and ap2.letter is not null
        order by ap2.applied_at desc nulls last limit 2) x;
      txt := jb_claude(
        'Eres el agente de candidaturas de Jobersity. Preparas la candidatura de un candidato real a una oferta. '
        || 'Devuelve SOLO un objeto JSON válido con: "letter" (carta de presentación de 110-150 palabras como máximo, en el idioma de la oferta (código ' || lng || '), primera persona, concreta, usando SOLO hechos que aparezcan en el perfil (no inventes logros, herramientas, cifras ni años: si el perfil es escueto, sé breve y habla de motivación y del encaje con las funciones de la oferta), sin placeholders como [Nombre]), '
        || '"answers" (objeto con respuestas cortas en ese mismo idioma a: "why_company", "why_you", "notice_period", "salary_expectation", "work_authorization"; si el perfil no da el dato pon null, nunca lo supongas). Importante: los "roles" del perfil son puestos a los que aspira, NO cargos que haya tenido; no digas que ha sido Head/Director de nada que el perfil no diga. "work_authorization" solo si el perfil lo dice explícitamente (no deduzcas países ni ciudades).'
        || case when jsonb_array_length(wins) > 0 then ' Si se incluyen "cartas_que_funcionaron", son cartas de este mismo candidato que consiguieron entrevista: imita su tono y su estructura, pero adapta todo el contenido a la nueva oferta y no copies frases.' else '' end,
        jsonb_build_array(jsonb_build_object('type','text','text', jsonb_build_object(
          'candidato', jsonb_build_object('nombre', a.name, 'puesto', a.target_role, 'nivel', a.seniority, 'ciudades', a.cities, 'perfil', coalesce(a.profile,'{}'::jsonb) - 'parsed_at' - 'roles_text' - 'skills_text'),
          'oferta', jsonb_build_object('titulo', a.title, 'empresa', a.company, 'ubicacion', a.location, 'descripcion', a.descr),
          'cartas_que_funcionaron', wins)::text)),
        1500);
      j := substring(txt from '\{.*\}')::jsonb;
      update jb_applications set status='ready', letter=j->>'letter', answers=j->'answers', ready_at=now(), error=null, personalized=true where id=a.id;
      n := n + 1;
    exception when others then
      update jb_applications set status='error', error=left(sqlerrm,300) where id=a.id;
    end;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_b2b_lead(p jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if coalesce(p->>'email','') !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then return false; end if;
  if (select count(*) from jb_b2b where created_at > now() - interval '1 hour') > 30 then return false; end if;
  insert into jb_b2b(company, name, email, phone, employees, message, lang, utm)
  values (left(p->>'company',150), left(p->>'name',120), lower(left(p->>'email',200)), left(p->>'phone',40), left(p->>'employees',30), left(p->>'message',2000), left(p->>'lang',5), p->'utm');
  return true;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_claude(p_system text, p_content jsonb, p_max integer DEFAULT 1500, p_model text DEFAULT 'claude-haiku-4-5-20251001'::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare t jsonb; r extensions.http_response; j jsonb; t0 timestamptz := clock_timestamp(); txt text;
begin
  t := jb_claude_target();
  if t is null then raise exception 'Falta la clave de Claude'; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '90000');
  r := extensions.http(('POST', t->>'url', jb_http_hdrs(t->'headers'), 'application/json',
        jsonb_build_object('model', p_model, 'max_tokens', p_max, 'system', p_system,
          'messages', jsonb_build_array(jsonb_build_object('role','user','content', p_content)))::text)::extensions.http_request);
  j := r.content::jsonb;
  if r.status <> 200 then
    insert into jb_ai_log(kind, ok, ms, error) values ('call', false, extract(milliseconds from clock_timestamp()-t0)::int, left(r.content, 500));
    raise exception 'Claude % %', r.status, left(coalesce(j->'error'->>'message', r.content), 300);
  end if;
  select string_agg(c->>'text', '') into txt from jsonb_array_elements(j->'content') c where c->>'type'='text';
  insert into jb_ai_log(kind, ok, ms, input_tokens, output_tokens) values ('call', true, extract(milliseconds from clock_timestamp()-t0)::int, (j->'usage'->>'input_tokens')::int, (j->'usage'->>'output_tokens')::int);
  return txt;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_claude_target()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity', 'vault'
AS $function$
declare k text; s text;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name='jb_anthropic_key' order by created_at desc limit 1;
  if k is not null then return jsonb_build_object('url','https://api.anthropic.com/v1/messages','headers', jsonb_build_object('x-api-key',k,'anthropic-version','2023-06-01','content-type','application/json')); end if;
  select decrypted_secret into s from vault.decrypted_secrets where name='jb_claude_proxy_secret' order by created_at desc limit 1;
  if s is not null then return jsonb_build_object('url','https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/jobersity-claude','headers', jsonb_build_object('x-jb-secret',s,'content-type','application/json')); end if;
  return null;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_count()
 RETURNS integer
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$ select count(*)::int from jb_leads where email is not null $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_cv_extract(p_lead uuid, p_content jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare txt text; cv jsonb;
begin
  txt := jb_claude(
    'Extraes un CV completo y devuelves SOLO un objeto JSON válido, sin texto alrededor, con estas claves: '
    || '"name", "email", "phone", "location", "linkedin" (string o null), "headline" (titular del CV), "summary" (resumen tal como lo da el CV, o null), '
    || '"experience" (array en orden cronológico inverso de objetos {"title","company","location","start","end","bullets":[...]} copiando fechas, cargos, empresas y cifras EXACTAMENTE como aparecen), '
    || '"education" (array de {"degree","school","year"}), "skills" (array), "tools" (array de software/plataformas), "languages" (array), "certifications" (array). '
    || 'Copia los hechos literalmente. No resumas logros, no inventes ni completes nada: si un dato no está, null o array vacío.',
    p_content, 4000);
  cv := jb_json(txt);
  if cv is null or jsonb_typeof(cv) <> 'object' or jsonb_typeof(cv->'experience') <> 'array' then raise exception 'cv_extract: no JSON'; end if;
  update jb_leads set cv_master = cv || jsonb_build_object('extracted_at', now()), updated_at = now() where id = p_lead;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_cv_get(p_id bigint, p_k uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select jsonb_build_object('cv', ap.cv_json, 'job', jsonb_build_object('title', jb.title, 'company', jb.company), 'lang', coalesce(nullif(jb.lang,''),'en'))
  from jb_applications ap join jb_jobs jb on jb.id=ap.job_id where ap.id=p_id and ap.cv_token=p_k and ap.cv_json is not null
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_cv_tailor(p_app bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare a record; txt text; cv jsonb; lng text; bad text; exps jsonb := '[]'; e jsonb; o jsonb; b jsonb; bl jsonb; i int; mskills text[];
begin
  select ap.id, l.cv_master m, jb.title, jb.company, jb.location, jb.lang job_lang, left(coalesce(jb.description,''), 6000) descr
    into a from jb_applications ap join jb_leads l on l.id=ap.lead_id join jb_jobs jb on jb.id=ap.job_id where ap.id=p_app;
  if a.m is null then return; end if;
  lng := coalesce(nullif(a.job_lang,''), 'en');
  txt := jb_claude(
    'Eres el editor de CVs de Jobersity. Recibes el CV real de un candidato ("cv", con los bullets numerados por puesto) y una oferta. Devuelves SOLO un objeto JSON válido: '
    || '{"headline": string, "summary": string, "experience": [{"i": índice del puesto en cv.experience, "bullets": [{"src": índice del bullet original, "text": bullet reescrito}]}], '
    || '"skills": [solo elementos de cv.skills], "tools": [solo elementos de cv.tools], "match_points": [3 frases]}. Idioma de salida: ' || lng || '. '
    || 'Objetivo: un CV de 1 página que el reclutador de esta oferta lea en 20 segundos y quiera llamar. '
    || 'REGLAS DURAS (un reclutador comprobará cada palabra en la entrevista): '
    || '1) headline: el titular real del cv o uno de sus cargos reales, como mucho seguido de 2 especialidades que el cv demuestre. NUNCA el título de la oferta ni un cargo que no haya tenido. '
    || '2) summary: 2-3 frases; cada afirmación debe salir de un bullet o dato concreto del cv. Prohibido sumar o estimar años de experiencia, prohibido "experto", "líder probado", "track record" o equipos/regiones que el cv no diga. '
    || '3) Cada bullet reescrito debe decir lo mismo que su bullet original (src): puedes usar el vocabulario de la oferta y poner la cifra delante, pero no añadir responsabilidades, alcance, herramientas ni resultados. Un bullet de salida = un bullet de origen. '
    || '4) Ordena puestos tal cual (cronología inversa), dentro de cada puesto pon primero los bullets más relevantes para la oferta, máx. 4 por puesto; puedes omitir bullets irrelevantes. '
    || '5) skills y tools: solo copias exactas de cv.skills / cv.tools, ordenadas por relevancia para la oferta. '
    || '6) match_points: 3 frases para el email al reclutador, solo con hechos del cv.',
    jsonb_build_array(jsonb_build_object('type','text','text', jsonb_build_object(
      'cv', jsonb_build_object('headline', a.m->'headline', 'summary', a.m->'summary', 'skills', a.m->'skills', 'tools', a.m->'tools',
            'experience', (select jsonb_agg(jsonb_build_object('i', ord-1, 'title', x->'title', 'company', x->'company', 'start', x->'start', 'end', x->'end',
                             'bullets', (select jsonb_agg(jsonb_build_object('src', bo-1, 'text', bt)) from jsonb_array_elements_text(coalesce(x->'bullets','[]')) with ordinality bb(bt, bo)))
                           order by ord) from jsonb_array_elements(a.m->'experience') with ordinality ee(x, ord)),
            'education', a.m->'education'),
      'oferta', jsonb_build_object('titulo', a.title, 'empresa', a.company, 'ubicacion', a.location, 'descripcion', a.descr))::text)),
    3000);
  cv := jb_json(txt);
  if cv is null or jsonb_typeof(cv->'experience') <> 'array' then raise exception 'cv_tailor: no JSON'; end if;

  -- reconstrucción desde el CV real: cargos, empresas, fechas y nº de bullets salen SIEMPRE del original
  for e in select value from jsonb_array_elements(cv->'experience') order by (value->>'i')::int loop
    i := (e->>'i')::int;
    o := a.m->'experience'->i;
    if o is null then raise exception 'cv_tailor: puesto inexistente %', i; end if;
    bl := '[]';
    for b in select value from jsonb_array_elements(coalesce(e->'bullets','[]')) loop
      if (b->>'src') is null or (o->'bullets'->((b->>'src')::int)) is null then continue; end if;   -- bullet sin origen: fuera
      bl := bl || jsonb_build_array(b->>'text');
    end loop;
    exps := exps || jsonb_build_array(jsonb_build_object('title', o->'title', 'company', o->'company', 'location', o->'location', 'start', o->'start', 'end', o->'end',
              'bullets', (select jsonb_agg(v) from (select v from jsonb_array_elements(bl) v limit 4) z)));
  end loop;
  -- puestos que la IA haya omitido se mantienen (un hueco en el CV es peor que un puesto poco relevante)
  for i in 0 .. jsonb_array_length(a.m->'experience')-1 loop
    if not exists (select 1 from jsonb_array_elements(cv->'experience') x where (x->>'i')::int = i) then
      o := a.m->'experience'->i;
      exps := exps || jsonb_build_array(jsonb_build_object('title', o->'title', 'company', o->'company', 'location', o->'location', 'start', o->'start', 'end', o->'end',
                'bullets', (select jsonb_agg(v) from (select v from jsonb_array_elements(coalesce(o->'bullets','[]')) v limit 2) z)));
    end if;
  end loop;
  -- mantener el orden original
  exps := (select jsonb_agg(x order by (select min(oi) from jsonb_array_elements(a.m->'experience') with ordinality q(y, oi)
                   where y->>'company' = x->>'company' and coalesce(y->>'start','') = coalesce(x->>'start',''))) from jsonb_array_elements(exps) x);

  select array_agg(lower(s)) into mskills from (select jsonb_array_elements_text(coalesce(a.m->'skills','[]') || coalesce(a.m->'tools','[]')) s) z;
  cv := jsonb_build_object(
    'name', a.m->'name', 'email', a.m->'email', 'phone', a.m->'phone', 'linkedin', a.m->'linkedin', 'location', a.m->'location',
    'headline', coalesce(cv->'headline', a.m->'headline'), 'summary', coalesce(cv->'summary', a.m->'summary'),
    'experience', exps,
    'skills', coalesce((select jsonb_agg(s) from jsonb_array_elements_text(coalesce(cv->'skills','[]')) s where lower(s) = any(mskills)), a.m->'skills'),
    'tools',  coalesce((select jsonb_agg(s) from jsonb_array_elements_text(coalesce(cv->'tools','[]')) s where lower(s) = any(mskills)), a.m->'tools'),
    'education', a.m->'education', 'languages', a.m->'languages', 'certifications', a.m->'certifications',
    'match_points', cv->'match_points');
  update jb_applications set cv_json = cv, cv_at = now(), cv_error = null where id = p_app;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_cv_worker()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare r record; n int := 0;
begin
  if jb_ai_key() is null then return 0; end if;
  for r in select ap.id from jb_applications ap join jb_leads l on l.id=ap.lead_id
           where ap.status in ('queued','ready') and ap.cv_json is null and l.cv_master is not null
             and (ap.cv_error is null or ap.cv_at is null or ap.cv_at < now() - interval '1 hour')
           order by ap.score desc nulls last, ap.created_at limit 8 loop
    begin
      perform jb_cv_tailor(r.id); n := n + 1;
    exception when others then
      update jb_applications set cv_error = left(sqlerrm, 300), cv_at = now() where id = r.id;
    end;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_detect_lang(p_title text, p_desc text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  with s as (select lower(coalesce(p_title,'') || ' ' || left(coalesce(p_desc,''), 2500)) t),
  w as (select unnest(regexp_split_to_array((select t from s), '[^a-zà-ÿßœ]+')) w),
  v(l, word) as (values
   ('en','the'),('en','and'),('en','with'),('en','you'),('en','our'),('en','will'),('en','are'),('en','experience'),('en','we'),('en','your'),
   ('de','und'),('de','der'),('de','die'),('de','das'),('de','mit'),('de','für'),('de','wir'),('de','sie'),('de','ist'),('de','ihre'),('de','bei'),('de','oder'),('de','erfahrung'),('de','kenntnisse'),
   ('fr','et'),('fr','les'),('fr','des'),('fr','pour'),('fr','vous'),('fr','nous'),('fr','une'),('fr','dans'),('fr','avec'),('fr','est'),('fr','expérience'),
   ('es','y'),('es','los'),('es','las'),('es','para'),('es','con'),('es','una'),('es','del'),('es','experiencia'),('es','buscamos'),('es','tu'),('es','nuestro'),
   ('pt','os'),('pt','com'),('pt','uma'),('pt','você'),('pt','não'),('pt','experiência'),('pt','vaga'),('pt','nossa'),('pt','seu'),('pt','são'),
   ('it','il'),('it','per'),('it','della'),('it','sono'),('it','esperienza'),('it','nostro'),('it','che'),('it','gli'),('it','delle'),
   ('nl','het'),('nl','van'),('nl','een'),('nl','voor'),('nl','wij'),('nl','je'),('nl','met'),('nl','ervaring'),('nl','jouw'),('nl','onze')),
  c as (select v.l, count(*) + case when v.l='de' and (select t from s) ~ '\((m/w/d|w/m/d|m/f/d|w/m/x)\)' then 3 else 0 end n from w join v on v.word = w.w group by v.l)
  select coalesce((select l from c order by n desc, (l='en') desc limit 1), 'en')
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_detect_req_langs(p_desc text)
 RETURNS text[]
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
declare s text := lower(left(coalesce(p_desc,''), 6000)); r text[] := '{}'; m jsonb := '{"de":"german|deutsch","fr":"french|français|francais","es":"spanish|español|castellano","pt":"portuguese|português|portugues","it":"italian|italiano","nl":"dutch|nederlands","pl":"polish","sv":"swedish","da":"danish","no":"norwegian","fi":"finnish","ja":"japanese","zh":"mandarin|chinese","ko":"korean","ar":"arabic","tr":"turkish","ru":"russian","cs":"czech","hu":"hungarian","ro":"romanian","el":"greek","he":"hebrew"}'; k text; n text; hit boolean; a text;
begin
  for k in select jsonb_object_keys(m) loop
    n := m->>k; hit := false;
    foreach a in array string_to_array(n, '|') loop
      if strpos(s, a) > 0 then hit := true; exit; end if;
    end loop;
    if k='de' and strpos(s,'deutsch') > 0 then hit := true; end if;
    continue when not hit;
    if s ~ ('(fluent|fluency|native|business[- ]level|excellent|very good|strong|proficien\w*|advanced|professional|written and spoken|c1|c2)[^.\n]{0,40}\m(' || n || ')\M')
       or s ~ ('\m(' || n || ')\M[^.\n]{0,30}(fluent|native|required|mandatory|is a must|must|c1|c2|essential|proficien)')
       or (k='de' and s ~ '(deutschkenntnisse|verhandlungssicher|fließend deutsch|deutsch fließend|sehr gute deutsch)') then
      r := r || k;
    end if;
  end loop;
  return r;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_email_key()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select coalesce((select decrypted_secret from vault.decrypted_secrets where name='jb_resend_key' order by created_at desc limit 1),
                  (select decrypted_secret from vault.decrypted_secrets where name='jb_claude_proxy_secret' order by created_at desc limit 1)) $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_email_worker()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare l record; en boolean; panel text; unsub text; html text; items text; ids bigint[]; w int := 0; d int := 0; t0 timestamptz := clock_timestamp(); ok boolean;
begin
  if jb_email_key() is null then return jsonb_build_object('skip','sin clave'); end if;
  -- 1) bienvenida
  for l in select * from jb_leads where email is not null and consent_at is not null and not email_opt_out and welcome_sent_at is null
           and last_step = 'done' and created_at > now() - interval '7 days' order by created_at limit 10 loop
    exit when clock_timestamp() - t0 > interval '40 seconds';
    en := coalesce(l.lang,'es') = 'en'; panel := 'https://jobersity.com/panel/' || l.id; unsub := panel || '?unsub=1';
    html := jb_email_wrap(case when en then 'en' else 'es' end,
      case when en then 'Your job agent is on 🌙' else 'Tu agente de empleo ya está trabajando 🌙' end,
      case when en then '<p style="line-height:1.6">From now on we look for jobs that fit you every day, while you sleep. Your private dashboard shows every match, why it fits you, and where we have applied.</p><p style="line-height:1.6">Tip: open it and mark the jobs you like with <b>♡ Interested</b>, so your agent learns what you want.</p>'
        else '<p style="line-height:1.6">Desde ahora buscamos cada día ofertas que encajan contigo, mientras duermes. En tu panel privado ves cada oferta, por qué encaja contigo y dónde hemos aplicado.</p><p style="line-height:1.6">Consejo: entra y marca con <b>♡ Me interesa</b> las que te gusten, así tu agente aprende lo que buscas.</p>' end,
      case when en then 'Open my dashboard' else 'Ver mi panel' end, panel, unsub);
    ok := jb_send_email(l.id, 'welcome', l.email, case when en then 'Your job agent is on' else 'Tu agente de empleo ya está trabajando' end, html, unsub);
    if not ok then exit; end if;
    update jb_leads set welcome_sent_at = now() where id = l.id; w := w + 1;
  end loop;
  -- 2) resumen diario de ofertas nuevas (máx 1 cada 20 h)
  for l in select ld.* from jb_leads ld where ld.email is not null and ld.consent_at is not null and not ld.email_opt_out and ld.welcome_sent_at is not null
           and (ld.last_digest_at is null or ld.last_digest_at < now() - interval '20 hours')
           and exists (select 1 from jb_matches m where m.lead_id = ld.id and m.status='found' and m.ai_scored and m.score >= 60 and m.emailed_at is null and m.user_feedback is null)
           limit 10 loop
    exit when clock_timestamp() - t0 > interval '45 seconds';
    en := coalesce(l.lang,'es') = 'en'; panel := 'https://jobersity.com/panel/' || l.id; unsub := panel || '?unsub=1';
    select array_agg(id), string_agg('<div style="padding:12px 0;border-top:1px solid #ECECEC">' || case when src = 'adzuna' then '<div style="font-size:11px;color:#6B7280;float:right"><a href="https://www.adzuna.es" style="color:#6B7280">Jobs</a> by Adzuna</div>' else '' end || '<a href="' || jb_esc(url) || '" style="color:#111827;font-weight:700;text-decoration:none">' || jb_esc(title) || '</a><div style="font-size:13px;color:#6B7280">' || jb_esc(concat_ws(' · ', company, location)) || '</div><div style="font-size:13px;margin-top:4px"><span style="color:#E8192C;font-weight:700">' || score || '%</span> · ' || jb_esc(reason) || '</div></div>', '' order by score desc)
      into ids, items
      from (select m.id, m.score, m.reason, j.title, j.company, j.location, j.url, j.source src from jb_matches m join jb_jobs j on j.id=m.job_id
            where m.lead_id = l.id and m.status='found' and m.ai_scored and m.score >= 60 and m.emailed_at is null and m.user_feedback is null order by m.score desc limit 5) s;
    html := jb_email_wrap(case when en then 'en' else 'es' end,
      case when en then 'New jobs that fit you' else 'Nuevas ofertas que encajan contigo' end,
      items || case when en then '<p style="font-size:14px;color:#6B7280;margin-top:12px">See all of them, and tell us which ones you like, in your dashboard.</p>' else '<p style="font-size:14px;color:#6B7280;margin-top:12px">Míralas todas y dinos cuáles te interesan en tu panel.</p>' end,
      case when en then 'See all my jobs' else 'Ver todas mis ofertas' end, panel, unsub);
    ok := jb_send_email(l.id, 'digest', l.email, case when en then cardinality(ids) || ' new jobs for you' else cardinality(ids) || ' ofertas nuevas para ti' end, html, unsub);
    if not ok then exit; end if;
    update jb_matches set emailed_at = now() where id = any(ids);
    update jb_leads set last_digest_at = now() where id = l.id; d := d + 1;
  end loop;
  return jsonb_build_object('welcome', w, 'digest', d);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_email_wrap(p_lang text, p_title text, p_body text, p_cta text, p_url text, p_unsub text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
select '<!doctype html><html><body style="margin:0;background:#F6F6F6;font-family:Inter,Arial,sans-serif;color:#111827">'
 || '<div style="max-width:560px;margin:0 auto;padding:24px 16px"><div style="font-size:20px;font-weight:800;margin-bottom:16px"><span style="display:inline-block;width:26px;height:26px;border-radius:8px;background:#E8192C;vertical-align:middle;margin-right:8px"></span>jobersity</div>'
 || '<div style="background:#fff;border-radius:16px;padding:24px;border:1px solid #ECECEC"><h1 style="font-size:22px;margin:0 0 12px">' || p_title || '</h1>' || p_body
 || '<p style="margin:24px 0 4px"><a href="' || p_url || '" style="display:inline-block;background:#E8192C;color:#fff;text-decoration:none;font-weight:700;padding:13px 22px;border-radius:12px">' || p_cta || '</a></p></div>'
 || '<p style="font-size:12px;color:#6B7280;margin-top:16px;line-height:1.5">Jobersity · Equinox Investment Group LLC · 30 N Gould St Ste N, Sheridan, WY 82801, USA<br>'
 || case when p_lang='en' then 'You get this email because you signed up at jobersity.com. <a href="' || p_unsub || '" style="color:#6B7280">Unsubscribe</a>'
    else 'Recibes este email porque te diste de alta en jobersity.com. <a href="' || p_unsub || '" style="color:#6B7280">Darme de baja</a>' end
 || '</p></div></body></html>' $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_esc(s text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
 select replace(replace(replace(coalesce(s,''),'&','&amp;'),'<','&lt;'),'>','&gt;') $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_fetch_ats(p_budget integer DEFAULT 50)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare src jb_sources; resp extensions.http_response; j jsonb; t0 timestamptz := clock_timestamp(); n int; m int; done int := 0; total int := 0; pfx text; c text; arr jsonb;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '12000');
  for src in select * from jb_sources where status in ('new','ok','error') or (status in ('dead','empty') and last_run < now() - interval '30 days')
             order by (status='new') desc, last_run nulls first limit 40 loop
    exit when clock_timestamp() - t0 > make_interval(secs => p_budget);
    n := 0; pfx := src.kind || ':' || src.slug || ':';
    begin
      if src.kind = 'smartrecruiters' then
        -- mercado hispano + Portugal: España, Portugal, México, Colombia, Argentina, Chile, Perú
        foreach c in array array['es','pt','mx','co','ar','cl','pe'] loop
          exit when clock_timestamp() - t0 > make_interval(secs => p_budget + 8);
          resp := extensions.http_get('https://api.smartrecruiters.com/v1/companies/' || src.slug || '/postings?limit=100&country=' || c);
          continue when resp.status <> 200;
          j := resp.content::jsonb;
          insert into jb_jobs(source, ext_id, title, company, location, remote, category, job_type, url, description, posted_at)
          select 'smartrecruiters', pfx || (x->>'id'), x->>'name', coalesce(src.company, x->'company'->>'name', src.slug),
                 concat_ws(', ', x->'location'->>'city', x->'location'->>'region', case upper(x->'location'->>'country') when 'ES' then 'Spain' when 'PT' then 'Portugal' when 'MX' then 'Mexico' when 'CO' then 'Colombia' when 'AR' then 'Argentina' when 'CL' then 'Chile' when 'PE' then 'Peru' else x->'location'->>'country' end),
                 coalesce((x->'location'->>'remote')::boolean, false), x->'department'->>'label', x->'typeOfEmployment'->>'label',
                 'https://jobs.smartrecruiters.com/' || src.slug || '/' || (x->>'id'),
                 concat_ws(' · ', x->'function'->>'label', x->'industry'->>'label', x->'experienceLevel'->>'label'), (x->>'releasedDate')::timestamptz
          from jsonb_array_elements(coalesce(j->'content','[]')) x
          on conflict (source, ext_id) do update set title=excluded.title, location=excluded.location, remote=excluded.remote, fetched_at=now();
          get diagnostics m = row_count; n := n + m;
        end loop;
      else
        resp := extensions.http_get(case src.kind
          when 'greenhouse' then 'https://boards-api.greenhouse.io/v1/boards/' || src.slug || '/jobs?content=true'
          when 'lever' then 'https://api.lever.co/v0/postings/' || src.slug || '?mode=json'
          when 'ashby' then 'https://api.ashbyhq.com/posting-api/job-board/' || src.slug || '?includeCompensation=true'
          when 'workable' then 'https://apply.workable.com/api/v1/widget/accounts/' || src.slug || '?details=true'
          when 'recruitee' then 'https://' || src.slug || '.recruitee.com/api/offers/' end);
        if resp.status <> 200 then
          update jb_sources set status='dead', last_run=now(), error='HTTP ' || resp.status where kind=src.kind and slug=src.slug;
          continue;
        end if;
        j := resp.content::jsonb;
        if src.kind = 'greenhouse' then
          insert into jb_jobs(source, ext_id, title, company, location, remote, category, url, description, posted_at)
          select 'greenhouse', pfx || (x->>'id'), x->>'title', coalesce(src.company, x->>'company_name', initcap(src.slug)), x->'location'->>'name',
                 coalesce(x->'location'->>'name','') ~* 'remote|anywhere|distributed', x->'departments'->0->>'name', x->>'absolute_url',
                 left(jb_unhtml(x->>'content'), 2500), coalesce((x->>'first_published')::timestamptz, (x->>'updated_at')::timestamptz)
          from jsonb_array_elements(j->'jobs') x
          on conflict (source, ext_id) do update set title=excluded.title, location=excluded.location, remote=excluded.remote, fetched_at=now();
        elsif src.kind = 'lever' then
          insert into jb_jobs(source, ext_id, title, company, location, remote, category, job_type, salary, url, description, posted_at)
          select 'lever', pfx || (x->>'id'), x->>'text', coalesce(src.company, initcap(src.slug)),
                 coalesce((select string_agg(v, ', ') from jsonb_array_elements_text(x->'categories'->'allLocations') v), x->'categories'->>'location'),
                 coalesce(x->>'workplaceType','') = 'remote' or coalesce(x->'categories'->>'location','') ~* 'remote',
                 x->'categories'->>'team', x->'categories'->>'commitment',
                 case when x ? 'salaryRange' then concat_ws(' ', x->'salaryRange'->>'min', '-', x->'salaryRange'->>'max', x->'salaryRange'->>'currency', x->'salaryRange'->>'interval') end,
                 x->>'hostedUrl', left(coalesce(x->>'descriptionPlain','') || ' ' || coalesce(x->>'additionalPlain',''), 2500), to_timestamp((x->>'createdAt')::bigint / 1000.0)
          from jsonb_array_elements(case when jsonb_typeof(j)='array' then j else '[]' end) x
          on conflict (source, ext_id) do update set title=excluded.title, location=excluded.location, remote=excluded.remote, fetched_at=now();
        elsif src.kind = 'ashby' then
          insert into jb_jobs(source, ext_id, title, company, location, remote, category, job_type, salary, url, description, posted_at)
          select 'ashby', pfx || (x->>'id'), x->>'title', coalesce(src.company, initcap(src.slug)),
                 concat_ws(', ', x->>'location', (select string_agg(s->>'location', ', ') from jsonb_array_elements(coalesce(x->'secondaryLocations','[]')) s)),
                 coalesce((x->>'isRemote')::boolean, false) or coalesce(x->>'workplaceType','') = 'Remote', x->>'department', x->>'employmentType',
                 x->'compensation'->>'compensationTierSummary', x->>'jobUrl', left(coalesce(x->>'descriptionPlain',''), 2500), (x->>'publishedAt')::timestamptz
          from jsonb_array_elements(coalesce(j->'jobs','[]')) x where coalesce((x->>'isListed')::boolean, true)
          on conflict (source, ext_id) do update set title=excluded.title, location=excluded.location, remote=excluded.remote, fetched_at=now();
        elsif src.kind = 'workable' then
          insert into jb_jobs(source, ext_id, title, company, location, remote, category, job_type, url, description, posted_at)
          select 'workable', pfx || (x->>'shortcode'), x->>'title', coalesce(src.company, j->>'name', initcap(src.slug)),
                 concat_ws(', ', nullif(x->>'city',''), nullif(x->>'state',''), nullif(x->>'country','')), coalesce((x->>'telecommuting')::boolean, false),
                 x->>'department', x->>'employment_type', coalesce(x->>'url', x->>'shortlink'), left(jb_unhtml(x->>'description'), 2500),
                 coalesce((x->>'published_on')::timestamptz, (x->>'created_at')::timestamptz, now())
          from jsonb_array_elements(coalesce(j->'jobs','[]')) x
          on conflict (source, ext_id) do update set title=excluded.title, location=excluded.location, remote=excluded.remote, fetched_at=now();
        else
          insert into jb_jobs(source, ext_id, title, company, location, remote, category, job_type, url, description, posted_at)
          select 'recruitee', pfx || (x->>'id'), x->>'title', coalesce(src.company, x->>'company_name', initcap(src.slug)),
                 concat_ws(', ', nullif(x->>'city',''), nullif(x->>'country','')), coalesce((x->>'remote')::boolean, false),
                 x->>'department', x->>'employment_type_code', x->>'careers_url', left(jb_unhtml(coalesce(x->>'description','') || ' ' || coalesce(x->>'requirements','')), 2500),
                 coalesce((x->>'published_at')::timestamptz, (x->>'created_at')::timestamptz, now())
          from jsonb_array_elements(coalesce(j->'offers','[]')) x
          on conflict (source, ext_id) do update set title=excluded.title, location=excluded.location, remote=excluded.remote, fetched_at=now();
        end if;
        get diagnostics n = row_count;
      end if;
      -- ofertas que la empresa ya ha quitado
      delete from jb_jobs where source = src.kind and ext_id like pfx || '%' and fetched_at < now()
        and not exists (select 1 from jb_matches mm where mm.job_id = jb_jobs.id and mm.status <> 'found');
      update jb_sources set status = case when n > 0 then 'ok' else 'empty' end, jobs = n, last_run = now(), error = null where kind=src.kind and slug=src.slug;
      done := done + 1; total := total + n;
    exception when others then
      update jb_sources set status='error', last_run=now(), error=left(sqlerrm, 300) where kind=src.kind and slug=src.slug;
    end;
  end loop;
  return jsonb_build_object('sources', done, 'jobs', total);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_fetch_devit()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare resp extensions.http_response; feed text; n int; out jsonb := '{}';
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '40000');
  foreach feed in array array['https://devitjobs.uk/job_feed.xml','https://germantechjobs.de/job_feed.xml','https://devitjobs.nl/job_feed.xml'] loop
    begin
      resp := extensions.http_get(feed);
      if resp.status = 200 then
        insert into jb_jobs(source, ext_id, title, company, location, remote, salary, job_type, url, description, posted_at)
        select 'devit', jb_xt(it,'/job/id'), jb_xt(it,'/job/title'), jb_xt(it,'/job/company'),
               concat_ws(', ', jb_xt(it,'/job/city'), jb_xt(it,'/job/country')),
               coalesce(jb_xt(it,'/job/title') || ' ' || jb_xt(it,'/job/location'), '') ~* 'remote',
               jb_xt(it,'/job/salary'), jb_xt(it,'/job/jobtype'), jb_xt(it,'/job/url'), left(jb_strip(jb_xt(it,'/job/description')), 2500),
               to_timestamp(jb_xt(it,'/job/pubdate'), 'DD.MM.YYYY')
        from unnest(xpath('//job', resp.content::xml)) it
        where jb_xt(it,'/job/id') is not null and to_timestamp(jb_xt(it,'/job/pubdate'), 'DD.MM.YYYY') > now() - interval '120 days'
        on conflict (source, ext_id) do update set fetched_at = now();
        get diagnostics n = row_count; out := out || jsonb_build_object(feed, n);
      end if;
    exception when others then out := out || jsonb_build_object(feed, left(sqlerrm,100)); end;
  end loop;
  return out;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_fetch_himalayas(p_budget integer DEFAULT 40)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare cur text; resp extensions.http_response; j jsonb; t0 timestamptz := clock_timestamp(); n int := 0; pages int := 0; oldest timestamptz;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '10000');
  select v into cur from jb_settings where k='himalayas_cursor';
  loop
    exit when clock_timestamp() - t0 > make_interval(secs => p_budget);
    begin
      resp := extensions.http_get('https://himalayas.app/jobs/api?limit=20' || coalesce('&cursor=' || nullif(cur,''), ''));
    exception when others then exit; end;
    exit when resp.status <> 200;
    begin j := resp.content::jsonb; exception when others then exit; end;
    if jsonb_typeof(j->'jobs') is distinct from 'array' then cur := null; exit; end if;
    if jsonb_array_length(j->'jobs') = 0 then cur := null; exit; end if;
    insert into jb_jobs(source, ext_id, title, company, location, remote, tags, category, job_type, salary, url, description, posted_at)
    select 'himalayas', x->>'guid', x->>'title', x->>'companyName',
           coalesce((select string_agg(t, ', ') from jsonb_array_elements_text(case when jsonb_typeof(x->'locationRestrictions')='array' then x->'locationRestrictions' else '[]'::jsonb end) t), 'Worldwide'), true,
           (select string_agg(t, ', ') from jsonb_array_elements_text(case when jsonb_typeof(x->'categories')='array' then x->'categories' else '[]'::jsonb end) t) || coalesce(', ' || (case when jsonb_typeof(x->'seniority')='array' then x->'seniority'->>0 else x->>'seniority' end), ''),
           (case when jsonb_typeof(x->'categories')='array' then x->'categories'->>0 end), x->>'employmentType',
           case when (x->>'minSalary') is not null then concat(x->>'minSalary', '-', x->>'maxSalary', ' ', x->>'currency') end,
           x->>'applicationLink', jb_strip(coalesce(x->>'description', x->>'excerpt')), to_timestamp((x->>'pubDate')::bigint)
    from jsonb_array_elements(j->'jobs') x
    on conflict (source, ext_id) do update set title=excluded.title, fetched_at=now();
    n := n + jsonb_array_length(j->'jobs'); pages := pages + 1;
    select min(to_timestamp((x->>'pubDate')::bigint)) into oldest from jsonb_array_elements(j->'jobs') x;
    cur := coalesce(j->>'nextCursor', j->>'cursor', j->'pagination'->>'nextCursor');
    -- al llegar a ofertas de hace más de 30 días, volvemos al principio
    if cur is null or oldest < now() - interval '30 days' then cur := null; exit; end if;
  end loop;
  insert into jb_settings(k, v) values ('himalayas_cursor', coalesce(cur,'')) on conflict (k) do update set v = excluded.v;
  return jsonb_build_object('pages', pages, 'jobs', n, 'cursor', cur);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_fetch_jobs()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare j jsonb; n_rem int := 0; n_arb int := 0; n_jcy int := 0; n_rok int := 0; n_him int := 0; pg int; g text; cur text; resp extensions.http_response; t0 timestamptz := clock_timestamp();
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '45000');
  -- Remotive (remoto mundial)
  begin
    resp := extensions.http_get('https://remotive.com/api/remote-jobs?limit=500');
    if resp.status = 200 then
      j := resp.content::jsonb;
      insert into jb_jobs(source, ext_id, title, company, location, remote, tags, category, job_type, salary, url, description, posted_at)
      select 'remotive', x->>'id', x->>'title', x->>'company_name', nullif(x->>'candidate_required_location',''), true,
             (select string_agg(t, ', ') from jsonb_array_elements_text(x->'tags') t), x->>'category', x->>'job_type', nullif(x->>'salary',''),
             x->>'url', jb_strip(x->>'description'), (x->>'publication_date')::timestamptz
      from jsonb_array_elements(j->'jobs') x
      on conflict (source, ext_id) do update set title=excluded.title, fetched_at=now();
      get diagnostics n_rem = row_count;
    end if;
  exception when others then null; end;
  -- Jobicy (remoto, por zona: España, México, LatAm, Europa, UK)
  foreach g in array array['spain','mexico','latam','europe','uk'] loop
    begin
      resp := extensions.http_get('https://jobicy.com/api/v2/remote-jobs?count=100&geo=' || g);
      if resp.status = 200 then
        j := resp.content::jsonb;
        insert into jb_jobs(source, ext_id, title, company, location, remote, tags, category, job_type, salary, url, description, posted_at)
        select 'jobicy', x->>'id', jb_strip(x->>'jobTitle'), x->>'companyName', coalesce(nullif(x->>'jobGeo',''), g), true,
               (select string_agg(t, ', ') from jsonb_array_elements_text(x->'jobIndustry') t) || coalesce(', ' || nullif(x->>'jobLevel','Any'), ''),
               (x->'jobIndustry'->>0), (x->'jobType'->>0),
               case when x ? 'salaryMin' then concat_ws(' ', x->>'salaryMin', '-', x->>'salaryMax', x->>'salaryCurrency', x->>'salaryPeriod') end,
               x->>'url', jb_strip(coalesce(x->>'jobDescription', x->>'jobExcerpt')), (x->>'pubDate')::timestamptz
        from jsonb_array_elements(j->'jobs') x
        on conflict (source, ext_id) do update set title=excluded.title, fetched_at=now();
        n_jcy := n_jcy + jsonb_array_length(coalesce(j->'jobs','[]'));
      end if;
    exception when others then null; end;
  end loop;
  -- RemoteOK
  begin
    resp := extensions.http_get('https://remoteok.com/api');
    if resp.status = 200 then
      j := resp.content::jsonb;
      insert into jb_jobs(source, ext_id, title, company, location, remote, tags, salary, url, description, posted_at)
      select 'remoteok', x->>'id', x->>'position', x->>'company', coalesce(nullif(x->>'location',''), 'Worldwide'), true,
             (select string_agg(t, ', ') from jsonb_array_elements_text(x->'tags') t),
             case when (x->>'salary_min')::int > 0 then concat((x->>'salary_min'), '-', (x->>'salary_max'), ' USD') end,
             x->>'url', jb_strip(x->>'description'), (x->>'date')::timestamptz
      from jsonb_array_elements(j) x where x ? 'position'
      on conflict (source, ext_id) do update set title=excluded.title, fetched_at=now();
      get diagnostics n_rok = row_count;
    end if;
  exception when others then null; end;
  -- Himalayas (remoto mundial, 15 páginas de 20)
  cur := null;
  for pg in 1..15 loop
    exit when clock_timestamp() - t0 > interval '150 seconds';
    begin
      resp := extensions.http_get('https://himalayas.app/jobs/api?limit=20' || coalesce('&cursor=' || cur, ''));
      exit when resp.status <> 200;
      j := resp.content::jsonb;
      exit when jsonb_array_length(coalesce(j->'jobs','[]')) = 0;
      insert into jb_jobs(source, ext_id, title, company, location, remote, tags, category, job_type, salary, url, description, posted_at)
      select 'himalayas', x->>'guid', x->>'title', x->>'companyName',
             coalesce((select string_agg(t, ', ') from jsonb_array_elements_text(x->'locationRestrictions') t), 'Worldwide'), true,
             (select string_agg(t, ', ') from jsonb_array_elements_text(x->'categories') t) || coalesce(', ' || (x->'seniority'->>0), ''),
             (x->'categories'->>0), x->>'employmentType',
             case when (x->>'minSalary') is not null then concat(x->>'minSalary', '-', x->>'maxSalary', ' ', x->>'currency') end,
             x->>'applicationLink', jb_strip(coalesce(x->>'description', x->>'excerpt')), to_timestamp((x->>'pubDate')::bigint)
      from jsonb_array_elements(j->'jobs') x
      on conflict (source, ext_id) do update set title=excluded.title, fetched_at=now();
      n_him := n_him + jsonb_array_length(j->'jobs');
      cur := j->>'nextCursor';
      exit when cur is null;
    exception when others then exit; end;
  end loop;
  -- Arbeitnow (Europa, 5 páginas)
  for pg in 1..5 loop
    exit when clock_timestamp() - t0 > interval '200 seconds';
    begin
      resp := extensions.http_get('https://www.arbeitnow.com/api/job-board-api?page=' || pg);
      exit when resp.status <> 200;
      j := resp.content::jsonb;
      exit when jsonb_array_length(coalesce(j->'data','[]')) = 0;
      insert into jb_jobs(source, ext_id, title, company, location, remote, tags, job_type, url, description, posted_at)
      select 'arbeitnow', x->>'slug', x->>'title', x->>'company_name', x->>'location', coalesce((x->>'remote')::boolean,false),
             (select string_agg(t, ', ') from jsonb_array_elements_text(x->'tags') t),
             (select string_agg(t, ', ') from jsonb_array_elements_text(x->'job_types') t),
             x->>'url', jb_strip(x->>'description'), to_timestamp((x->>'created_at')::bigint)
      from jsonb_array_elements(j->'data') x
      on conflict (source, ext_id) do update set title=excluded.title, fetched_at=now();
      n_arb := n_arb + jsonb_array_length(j->'data');
    exception when others then exit; end;
  end loop;
  delete from jb_jobs where posted_at < now() - interval '60 days' and id not in (select job_id from jb_matches where status<>'found');
  return jsonb_build_object('remotive', n_rem, 'jobicy', n_jcy, 'remoteok', n_rok, 'himalayas', n_him, 'arbeitnow', n_arb, 'total', (select count(*) from jb_jobs), 'secs', round(extract(epoch from clock_timestamp()-t0)));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_fetch_more()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare resp extensions.http_response; j jsonb; n_muse int := 0; n int; t0 timestamptz := clock_timestamp(); pg int; i int; loc text;
  out jsonb := '{}'; locs text[] := array['Flexible / Remote','Madrid, Spain','Barcelona, Spain','London, United Kingdom','Berlin, Germany','Amsterdam, Netherlands','Dublin, Ireland','Toronto, Canada','Sydney, Australia','Copenhagen, Denmark','Paris, France','Lisbon, Portugal','Mexico City, Mexico','New York, NY','San Francisco, CA','Chicago, IL','Austin, TX','Miami, FL','Boston, MA','Seattle, WA'];
  feed text; cat text;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '20000');
  -- 1) The Muse (gratis, sin clave, ~400.000 ofertas): 6 páginas de lo más nuevo + 4 de una ciudad que rota
  select coalesce(v::int,0) into pg from jb_settings where k='muse_page';
  pg := coalesce(pg,0);
  for i in 0..19 loop
    exit when clock_timestamp() - t0 > interval '35 seconds';
    begin
      if i < 12 then
        resp := extensions.http_get('https://www.themuse.com/api/public/jobs?descending=true&page=' || (1 + (pg * 12 + i) % 300));
      else
        loc := locs[1 + ((pg * 8 + i) % cardinality(locs))];
        resp := extensions.http_get('https://www.themuse.com/api/public/jobs?descending=true&page=' || (1 + (pg % 10)) || '&location=' || replace(replace(replace(loc,' ','%20'),',','%2C'),'/','%2F'));
      end if;
      if resp.status <> 200 then exit; end if;
      j := resp.content::jsonb;
      insert into jb_jobs(source, ext_id, title, company, location, remote, tags, category, job_type, url, description, posted_at)
      select 'themuse', x->>'id', x->>'name', x->'company'->>'name',
             (select string_agg(l->>'name', '; ') from jsonb_array_elements(x->'locations') l),
             exists (select 1 from jsonb_array_elements(x->'locations') l where l->>'name' ilike '%remote%'),
             (select string_agg(l->>'name', ', ') from jsonb_array_elements(x->'levels') l),
             x->'categories'->0->>'name', x->>'type', x->'refs'->>'landing_page', left(jb_strip(x->>'contents'), 2500), (x->>'publication_date')::timestamptz
      from jsonb_array_elements(j->'results') x
      on conflict (source, ext_id) do update set fetched_at = now();
      get diagnostics n = row_count; n_muse := n_muse + n;
    exception when others then exit; end;
  end loop;
  insert into jb_settings(k, v) values ('muse_page', (pg + 1)::text) on conflict (k) do update set v = excluded.v;
  out := out || jsonb_build_object('themuse', n_muse);

  -- 2) We Work Remotely (RSS, remoto)
  begin
    resp := extensions.http_get('https://weworkremotely.com/remote-jobs.rss');
    if resp.status = 200 then
      insert into jb_jobs(source, ext_id, title, company, location, remote, category, job_type, url, description, posted_at)
      select 'wwr', md5(link), coalesce(nullif(trim(split_part(title, ':', 2)),''), title), nullif(trim(split_part(title, ':', 1)),''),
             coalesce(region, 'Anywhere in the World'), true, category, typ, link, left(jb_strip(descr), 2500), pub
      from (select distinct on (jb_xt(it,'/item/link')) jb_xt(it,'/item/link') link, jb_xt(it,'/item/title') title, jb_xt(it,'/item/region') region, jb_xt(it,'/item/category') category,
                   jb_xt(it,'/item/type') typ, jb_xt(it,'/item/description') descr, jb_xt(it,'/item/pubDate')::timestamptz pub
            from unnest(xpath('//item', resp.content::xml)) it) s
      where link is not null
      on conflict (source, ext_id) do update set fetched_at = now();
      get diagnostics n = row_count; out := out || jsonb_build_object('wwr', n);
    end if;
  exception when others then out := out || jsonb_build_object('wwr_err', left(sqlerrm,120)); end;

  -- 3) Working Nomads (remoto)
  begin
    resp := extensions.http_get('https://www.workingnomads.com/api/exposed_jobs/');
    if resp.status = 200 then
      insert into jb_jobs(source, ext_id, title, company, location, remote, tags, category, url, description, posted_at)
      select 'workingnomads', md5(x->>'url'), x->>'title', x->>'company_name', coalesce(nullif(x->>'location',''),'Worldwide'), true, x->>'tags', x->>'category_name',
             x->>'url', left(jb_strip(x->>'description'), 2500), (x->>'pub_date')::timestamptz
      from jsonb_array_elements(resp.content::jsonb) x
      on conflict (source, ext_id) do update set fetched_at = now();
      get diagnostics n = row_count; out := out || jsonb_build_object('workingnomads', n);
    end if;
  exception when others then out := out || jsonb_build_object('wn_err', left(sqlerrm,120)); end;

  -- 4) Tecnoempleo (España, tecnología)
  begin
    resp := extensions.http_get('https://www.tecnoempleo.com/alertas-empleo-rss.php');
    if resp.status = 200 then
      insert into jb_jobs(source, ext_id, title, company, location, remote, url, description, posted_at)
      select 'tecnoempleo', md5(link), title,
             nullif(trim(substring(d from 'Empresa:</b>(?:&nbsp;|\s)*([^<]+)')),''),
             concat_ws(', ', nullif(trim(replace(substring(d from 'Población:</b>(?:&nbsp;|\s)*([^<]*)'),'&nbsp;','')),''), nullif(trim(replace(substring(d from 'Provincia:</b>(?:&nbsp;|\s)*([^<]+)'),'&nbsp;','')),''), 'Spain'),
             d ~* '(remoto|teletrabajo)', link, left(jb_strip(d), 2500), pub
      from (select jb_xt(it,'/item/link') link, jb_xt(it,'/item/title') title, jb_xt(it,'/item/description') d, jb_xt(it,'/item/pubDate')::timestamptz pub
            from unnest(xpath('//item', resp.content::xml)) it) s
      where link is not null
      on conflict (source, ext_id) do update set fetched_at = now();
      get diagnostics n = row_count; out := out || jsonb_build_object('tecnoempleo', n);
    end if;
  exception when others then out := out || jsonb_build_object('tecno_err', left(sqlerrm,120)); end;

  -- 5) Get on Board (Latinoamérica + remoto, en español)
  foreach cat in array array['programming','sysadmin-devops-qa','data-science-analytics','design-ux','digital-marketing','sales','customer-support','operations-management','advertising-media','mobile-developer','product-management','human-resources'] loop
    exit when clock_timestamp() - t0 > interval '50 seconds';
    begin
      resp := extensions.http_get('https://www.getonbrd.com/api/v0/categories/' || cat || '/jobs?per_page=100&expand=%5B%22company%22%5D');
      if resp.status = 200 then
        insert into jb_jobs(source, ext_id, title, company, location, remote, category, salary, url, description, posted_at)
        select 'getonboard', x->>'id', x->'attributes'->>'title', x->'attributes'->'company'->'data'->'attributes'->>'name',
               coalesce(nullif(concat_ws(', ', (select string_agg(c, ', ') from jsonb_array_elements_text(x->'attributes'->'countries') c)),''), x->'attributes'->'company'->'data'->'attributes'->>'country'),
               coalesce((x->'attributes'->>'remote')::boolean, false), cat,
               case when (x->'attributes'->>'min_salary') is not null then concat(x->'attributes'->>'min_salary','-',x->'attributes'->>'max_salary',' USD/mes') end,
               x->'links'->>'public_url', left(jb_strip(coalesce(x->'attributes'->>'description','') || ' ' || coalesce(x->'attributes'->>'functions','')), 2500),
               to_timestamp((x->'attributes'->>'published_at')::bigint)
        from jsonb_array_elements(resp.content::jsonb->'data') x
        on conflict (source, ext_id) do update set fetched_at = now();
        get diagnostics n = row_count; out := out || jsonb_build_object('getonboard_' || cat, n);
      end if;
    exception when others then null; end;
  end loop;
  return out;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_fill_desc(p_budget integer DEFAULT 40)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare r record; resp extensions.http_response; j jsonb; n int := 0; t0 timestamptz := clock_timestamp(); d text;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '8000');
  for r in select j.id, j.ext_id from jb_jobs j
           where j.source = 'smartrecruiters' and (j.description is null or length(j.description) < 120)
           order by exists (select 1 from jb_matches m where m.job_id = j.id) desc, j.posted_at desc nulls last limit 60 loop
    exit when clock_timestamp() - t0 > make_interval(secs => p_budget);
    begin
      resp := extensions.http_get('https://api.smartrecruiters.com/v1/companies/' || split_part(r.ext_id, ':', 2) || '/postings/' || split_part(r.ext_id, ':', 3));
      if resp.status = 200 then
        j := resp.content::jsonb;
        d := concat_ws(' ', j->'jobAd'->'sections'->'companyDescription'->>'text', j->'jobAd'->'sections'->'jobDescription'->>'text', j->'jobAd'->'sections'->'qualifications'->>'text');
        update jb_jobs set description = left(jb_unhtml(d), 2500) where id = r.id;
        n := n + 1;
      elsif resp.status = 404 then
        delete from jb_jobs where id = r.id and not exists (select 1 from jb_matches m where m.job_id = r.id and m.status <> 'found');
      end if;
    exception when others then null; end;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_fix_mojibake(s text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
begin
  if s is null or s !~ '(Ã|â€)' then return s; end if;
  begin return convert_from(convert_to(s, 'LATIN1'), 'UTF8'); exception when others then return s; end;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_http_hdrs(h jsonb)
 RETURNS http_header[]
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select coalesce(array_agg(extensions.http_header(key, value)), '{}') from jsonb_each_text(h) where key <> 'content-type'
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select auth.uid() is not null
     and auth.uid()::text = (select v from jb_settings where k='admin_uid')
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_is_robot()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select coalesce((current_setting('request.headers', true)::json->>'x-robot-token') = (select v from jb_secrets where k='robot_token'), false)
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_job_public(p_id bigint)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select jsonb_build_object('id', j.id, 'title', j.title, 'company', j.company, 'location', j.location, 'remote', j.remote,
    'posted_at', j.posted_at, 'salary', nullif(j.salary,''), 'job_type', j.job_type, 'category', j.category, 'lang', j.lang,
    'url', j.url, 'source', j.source, 'description', left(coalesce(j.description,''), 9000))
  from jb_jobs j where j.id = p_id and j.source <> 'adzuna'
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_jobs_lang_trg()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'jobersity', 'extensions'
AS $function$
begin
  new.title := jb_fix_mojibake(new.title); new.company := jb_fix_mojibake(new.company); new.location := jb_fix_mojibake(new.location);
  new.lang := jb_detect_lang(new.title, new.description);
  new.req_langs := jb_detect_req_langs(new.description);
  if new.lang <> 'en' and not (new.lang = any(new.req_langs)) then new.req_langs := new.req_langs || new.lang; end if;
  new.norm := lower(extensions.unaccent(coalesce(new.title,''))) || ' ' || lower(coalesce(new.tags,'') || ' ' || coalesce(new.category,''));
  return new;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_json(p text)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
declare a int; b int; s text;
begin
  a := least(nullif(position('{' in p),0), nullif(position('[' in p),0));
  if a is null then a := greatest(position('{' in p), position('[' in p)); end if;
  if a = 0 then return null; end if;
  s := substr(p, a);
  b := greatest(length(s) - position('}' in reverse(s)) + 1, length(s) - position(']' in reverse(s)) + 1);
  return substr(s, 1, b)::jsonb;
exception when others then return null;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_keywords(p_role text)
 RETURNS text[]
 LANGUAGE sql
 STABLE
 SET search_path TO 'jobersity', 'extensions'
AS $function$
  with w as (
    select distinct lower(extensions.unaccent(t)) t
    from regexp_split_to_table(coalesce(p_role,''), '[^[:alnum:]áéíóúñü+#]+') t
    where length(t) >= 2 and lower(t) not in ('de','del','la','el','en','y','o','the','and','of','for','con','para','los','las','un','una','junior','senior','jr','sr','intermedio','mid','manager')
  )
  select coalesce(array_agg(distinct k) filter (where k is not null), '{}') from (
    select t k from w
    union all
    select unnest(s.en) from w join jb_synonyms s on w.t like s.es || '%'
  ) z
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_lead_langs(p_id uuid)
 RETURNS text[]
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'jobersity'
AS $function$
declare l jb_leads; r text[] := '{}'; x text;
begin
  select * into l from jb_leads where id=p_id;
  if not found then return array['en']; end if;
  r := coalesce(l.languages, '{}');
  for x in select lower(extensions.unaccent(v)) from jsonb_array_elements_text(case when jsonb_typeof(l.profile->'languages')='array' then l.profile->'languages' else '[]' end) v loop
    continue when x ~ '(a1|a2|basic|basico|elementary|beginner|nociones)';
    r := r || case when x ~ '(spanish|espanol|castellano)' then 'es' when x ~ '(english|ingles)' then 'en' when x ~ '(german|aleman|deutsch)' then 'de'
      when x ~ '(french|frances)' then 'fr' when x ~ '(portug)' then 'pt' when x ~ '(italian)' then 'it' when x ~ '(dutch|neerland|holand)' then 'nl'
      when x ~ '(polish|polaco)' then 'pl' when x ~ '(swedish|sueco)' then 'sv' when x ~ '(danish|danes)' then 'da' else null end;
  end loop;
  r := array_remove(r, null);
  if cardinality(r) = 0 then r := array[coalesce(left(l.lang,2),'es'), 'en']; end if;
  return (select array_agg(distinct v) from unnest(r) v);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_li_claude(p_url text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare t jsonb; r extensions.http_response; j jsonb; txt text;
begin
  t := jb_claude_target(); if t is null then raise exception 'sin clave'; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '120000');
  r := extensions.http(('POST', t->>'url', jb_http_hdrs(t->'headers'), 'application/json',
    jsonb_build_object('model','claude-haiku-4-5-20251001','max_tokens',1500,
      'tools', jsonb_build_array(jsonb_build_object('type','web_search_20250305','name','web_search','max_uses',2)),
      'system', 'Buscas en la web la informacion PUBLICA del perfil profesional de una persona a partir de la URL de su LinkedIn (la da ella misma para buscar trabajo). Busca la URL exacta y el slug. Devuelve SOLO texto plano con lo que encuentres, sin inventar nada: nombre, titular, ubicacion, puesto y empresa actual, puestos y empresas anteriores con fechas si salen, formacion, idiomas, habilidades. Si no encuentras a esa persona con seguridad (mismo slug de la URL), responde exactamente NO_ENCONTRADO.',
      'messages', jsonb_build_array(jsonb_build_object('role','user','content','Perfil: ' || p_url)))::text)::extensions.http_request);
  j := r.content::jsonb;
  if r.status <> 200 then raise exception 'Claude % %', r.status, left(coalesce(j->'error'->>'message', r.content), 300); end if;
  select string_agg(c->>'text', '') into txt from jsonb_array_elements(j->'content') c where c->>'type'='text';
  insert into jb_ai_log(kind, ok, ms, input_tokens, output_tokens) values ('li_search', true, 0, (j->'usage'->>'input_tokens')::int, (j->'usage'->>'output_tokens')::int);
  return jsonb_build_object('text', txt, 'usage', j->'usage');
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_li_to_queue(p_lead uuid, p_item jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare clean jsonb; txt text;
begin
  clean := p_item - 'photo' - 'profilePicture' - 'backgroundPicture' - 'coverPicture' - 'moreProfiles' - 'peopleAlsoViewed' - 'similarProfiles' - 'images';
  txt := 'Perfil de LinkedIn del candidato (datos en JSON, tal cual aparecen en su perfil publico):' || chr(10) || left(clean::text, 45000);
  insert into jb_ai_queue(lead_id, kind, media_type, data_b64) values (p_lead, 'cv', 'text/plain', encode(convert_to(txt, 'UTF8'), 'base64'));
  update jb_leads set name = coalesce(name, nullif(trim(coalesce(p_item->>'firstName','') || ' ' || coalesce(p_item->>'lastName','')), '')), source = coalesce(source, 'linkedin'), updated_at = now() where id = p_lead;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_li_worker()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare r record; n int := 0; cid bigint; cb64 text; res jsonb; txt text; u jsonb; cost numeric;
begin
  if jb_ai_key() is null then return 0; end if;
  for r in select * from jb_li_fetch where status = 'queued' order by id limit 2 for update skip locked loop
    begin
      cid := null; cb64 := null;
      select f.id, a.data_b64 into cid, cb64 from jb_li_fetch f join jb_ai_queue a on a.lead_id = f.lead_id and a.kind = 'cv' and a.media_type = 'text/plain' and a.data_b64 is not null
        where f.slug = r.slug and f.status = 'done' and f.done_at > now() - interval '30 days' order by f.id desc limit 1;
      if cid is not null then
        insert into jb_ai_queue(lead_id, kind, media_type, data_b64) values (r.lead_id, 'cv', 'text/plain', cb64);
        update jb_li_fetch set status = 'cached', done_at = now() where id = r.id;
        n := n + 1; continue;
      end if;
      res := jb_li_claude(r.url);
      txt := trim(coalesce(res->>'text', '')); u := res->'usage';
      cost := round(coalesce((u->'server_tool_use'->>'web_search_requests')::numeric, 0) * 0.01 + coalesce((u->>'input_tokens')::numeric, 0) / 1e6 + coalesce((u->>'output_tokens')::numeric, 0) * 5 / 1e6, 4);
      if txt = '' or txt ilike '%NO_ENCONTRADO%' or length(txt) < 150 then
        update jb_li_fetch set status = 'empty', done_at = now(), cost_usd = cost, error = left(txt, 300) where id = r.id;
        continue;
      end if;
      insert into jb_ai_queue(lead_id, kind, media_type, data_b64) values (r.lead_id, 'cv', 'text/plain', encode(convert_to('Perfil profesional publico del candidato (encontrado en la web a partir de su LinkedIn ' || r.url || '):' || chr(10) || left(txt, 20000), 'UTF8'), 'base64'));
      update jb_leads set source = coalesce(source, 'linkedin'), updated_at = now() where id = r.lead_id;
      update jb_li_fetch set status = 'done', done_at = now(), cost_usd = cost where id = r.id;
      n := n + 1;
    exception when others then
      update jb_li_fetch set status = 'error', error = left(sqlerrm, 300), done_at = now() where id = r.id;
    end;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_linkedin_request(p_id uuid, p_url text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare l jb_leads; s text; v_ip text; em text; dom text; dcap int; mcap int; hd jsonb;
begin
  select * into l from jb_leads where id = p_id;
  if l.id is null or coalesce(l.email,'') = '' or length(regexp_replace(coalesce(l.whatsapp,''), '\D', '', 'g')) < 8 then
    return jsonb_build_object('ok', false, 'reason', 'contact');
  end if;
  s := lower((regexp_match(coalesce(p_url,''), 'linkedin\.com/in/([A-Za-z0-9%_\-]{3,100})'))[1]);
  if s is null then return jsonb_build_object('ok', false, 'reason', 'url'); end if;
  em := lower(l.email); dom := split_part(em, '@', 2);
  if dom ~ '(mailinator|guerrillamail|10minutemail|tempmail|temp-mail|yopmail|trashmail|sharklasers|getnada|dispostable|maildrop|fakeinbox|throwawaymail|mintemail|moakt|emailondeck|mohmal)' then
    return jsonb_build_object('ok', false, 'reason', 'email');
  end if;
  begin hd := current_setting('request.headers', true)::jsonb; exception when others then hd := null; end;
  v_ip := left(split_part(coalesce(hd->>'cf-connecting-ip', hd->>'x-forwarded-for', ''), ',', 1), 64);
  if v_ip = '' then v_ip := null; end if;
  if jb_apify_key() is null then return jsonb_build_object('ok', false, 'reason', 'off'); end if;
  if exists (select 1 from jb_li_fetch where lead_id = p_id) then return jsonb_build_object('ok', true, 'reason', 'already'); end if;
  if (select count(*) from jb_li_fetch where email = em and created_at > now() - interval '1 day') >= 1 then return jsonb_build_object('ok', false, 'reason', 'limit'); end if;
  if v_ip is not null and (select count(*) from jb_li_fetch f where f.ip = v_ip and f.created_at > now() - interval '1 day') >= 3 then return jsonb_build_object('ok', false, 'reason', 'limit'); end if;
  dcap := coalesce((select v::int from jb_settings where k='li_daily_cap'), 80);
  mcap := coalesce((select v::int from jb_settings where k='li_monthly_cap'), 1200);
  if (select count(*) from jb_li_fetch where status in ('queued','done') and created_at > now() - interval '1 day') >= dcap
     or (select count(*) from jb_li_fetch where status in ('queued','done') and created_at > date_trunc('month', now())) >= mcap then
    insert into jb_li_fetch(lead_id, url, slug, email, ip, status, error) values (p_id, 'https://www.linkedin.com/in/'||s, s, em, v_ip, 'blocked', 'cap');
    return jsonb_build_object('ok', false, 'reason', 'cap');
  end if;
  insert into jb_li_fetch(lead_id, url, slug, email, ip) values (p_id, 'https://www.linkedin.com/in/'||s, s, em, v_ip);
  update jb_leads set linkedin_url = 'https://www.linkedin.com/in/'||s, updated_at = now() where id = p_id;
  return jsonb_build_object('ok', true);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_linkedin_status(p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select coalesce((select jsonb_build_object('status', status) from jb_li_fetch where lead_id = p_id order by id desc limit 1), jsonb_build_object('status', null))
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_lock_admin()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if lower(new.email) = (select lower(v) from jb_settings where k='admin_email')
     and not exists (select 1 from jb_settings where k='admin_uid') then
    insert into jb_settings(k,v) values ('admin_uid', new.id::text);
  end if;
  return new;
exception when others then return new;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_match_all()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare n int;
begin
  -- se reparte en segundo plano (jb_rematch_worker, 10 usuarios por minuto)
  update jb_leads set rematch_at = now() where email is not null and (target_role is not null or profile is not null) and rematch_at is null;
  get diagnostics n = row_count;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_match_lead(p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare l jb_leads; direct text[]; core text[]; syn text[]; cities text[]; n int := 0; sen text; en boolean; kept bigint[];
  langs text[]; dw jsonb; phrase_rx text; kw_rx text; ok_rx text; any_rx text; g jb_geo; cand bigint[]; city_rx text;
  gen_rx constant text := '^(senior|sr|junior|jr|lead|head|director|principal|staff|chief|associate|intern|specialist|executive|officer|assistant|coordinator|manager|ii|iii|iv|mid|level|remote|team|global|international|y|de|en|of|and|the|for)$';
begin
  select * into l from jb_leads where id=p_id;
  if not found then return 0; end if;
  direct := jb_words(coalesce(l.target_role,'') || ' ' || coalesce(l.profile->>'roles','') || ' ' || coalesce(l.profile->>'skills',''));
  if cardinality(direct) = 0 then return 0; end if;
  dw := (select jsonb_agg(jsonb_build_object('k', k, 'rx', jb_stem_rx(k), 'gen', k ~ gen_rx)) from unnest(direct) k);
  core := (select coalesce(array_agg(distinct k), '{}') from unnest(jb_words(coalesce(l.target_role,'') || ' ' || coalesce(l.profile->>'roles',''))) k where k !~ gen_rx);
  if cardinality(core) = 0 then core := (select array_agg(distinct k) from unnest(direct) k where k !~ gen_rx); end if;
  if core is null or cardinality(core) = 0 then core := direct; end if;
  syn := (select coalesce(array_agg(distinct e) filter (where not (e = any(direct))), '{}') from jb_synonyms s, unnest(core) d, unnest(s.en) e where d like s.es || '%');
  cities := (select coalesce(array_agg(lower(extensions.unaccent(trim(c)))) filter (where trim(c) <> ''), '{}') from regexp_split_to_table(coalesce(l.cities,''), ',') c);
  sen := lower(coalesce(l.seniority,''));
  en := coalesce(l.lang,'es') = 'en';
  langs := jb_lead_langs(p_id);
  kw_rx := (select string_agg(jb_stem_rx(k), '|') from unnest(core || syn) k);
  phrase_rx := (select string_agg(regexp_replace(lower(extensions.unaccent(trim(p))), '([^a-z0-9 ])', '\\\1', 'g'), '|')
                from (select l.target_role p union all select jsonb_array_elements_text(case when jsonb_typeof(l.profile->'roles')='array' then l.profile->'roles' else '[]' end)) x
                where length(trim(coalesce(p,''))) >= 3);
  phrase_rx := coalesce(phrase_rx, '$^');
  city_rx := (select '\m(' || string_agg('(' || r || ')', '|') || ')\M' from (select jb_place_rx(c) r from regexp_split_to_table(coalesce(l.cities,''), ',') c) s where r is not null and r <> '');
  select * into g from jb_geo where code = upper(coalesce(l.country,''));
  ok_rx := 'worldwide|anywhere|global|^remote( job)?$|^$' || case when g.code is not null then '|' || g.rx || '|' || jb_region_rx(g.region) else '' end;
  any_rx := (select string_agg(rx, '|') from jb_geo) || '|' || jb_region_rx('EU') || '|' || jb_region_rx('NA') || '|' || jb_region_rx('LATAM') || '|' || jb_region_rx('APAC') || '|' || jb_region_rx('MEA');
  if g.code is null then any_rx := '$^'; end if;
  execute format($q$select array_agg(id) from (select j.id from jb_jobs j
      where j.norm ~ %L
        and (j.posted_at > now() - interval '35 days' or (j.source in ('greenhouse','lever','ashby','recruitee','workable','smartrecruiters','devit','tecnoempleo') and j.posted_at > now() - interval '120 days'))
        and coalesce(j.lang,'en') = any(%L::text[]) and coalesce(j.req_langs,'{}') <@ %L::text[]
      order by (j.norm ~ %L) desc, (j.remote or lower(extensions.unaccent(coalesce(j.location,''))) ~ %L) desc, j.posted_at desc nulls last limit 1500) s$q$, kw_rx, langs, langs, phrase_rx, coalesce(city_rx, '.')) into cand;
  if cand is null then cand := '{}'; end if;
  with base as (
    select j.id, j.remote, lower(extensions.unaccent(j.title)) t, lower(coalesce(j.company,'')) co, lower(coalesce(j.tags,'') || ' ' || coalesce(j.category,'')) tg,
           '' d, lower(extensions.unaccent(coalesce(j.location,''))) loc
    from jb_jobs j where j.id = any(cand) and j.title !~* 'unpaid'
  ), scored as (
    select id, remote, t, co, loc,
      (select coalesce(sum(case when t ~ (w->>'rx') then case when (w->>'gen')::boolean then 8 else 35 end
                                when tg like '%'||(w->>'k')||'%' then case when (w->>'gen')::boolean then 2 else 10 end else 0 end),0) from jsonb_array_elements(dw) w)
      + (select coalesce(sum(case when t like '%'||k||'%' then 20 when tg like '%'||k||'%' then 6 else 0 end),0) from unnest(syn) k) as kscore,
      case when city_rx is not null and loc ~ city_rx then 25 else 0 end as cscore,
      case when sen in ('junior') and t ~ '(senior|lead|head|director|principal|staff|vp)' then -35
           when sen in ('junior') and t ~ '(junior|intern|trainee|graduate|entry)' then 15
           when sen in ('senior','manager') and t ~ '(senior|lead|head|principal|staff)' then 10
           when sen in ('senior','manager') and t ~ '(junior|intern|trainee|werkstudent|praktikum)' then -35
           when sen in ('intermedio','mid') and t ~ '(head|director|vp|intern|praktikum)' then -25
           else 0 end as sscore
    from base
  ), filtered as (
    select distinct on (t, co) id, remote, kscore, cscore,
      greatest(1, least(98, kscore + cscore + sscore + case when remote and coalesce(l.work_mode,'both') in ('remote','both') then 10 else 0 end)) score
    from scored
    where kscore >= 30
      and (t !~ '^(linguist|translator|annotator|ai trainer|data annotation)' or array_to_string(direct,' ') ~ '(linguist|translat|traduc|annot)')
      and (case coalesce(l.work_mode,'both') when 'remote' then remote when 'cities' then cscore > 0 else (remote or cscore > 0 or cardinality(cities)=0) end)
      and (cscore > 0 or loc ~ ok_rx or loc !~ any_rx)
    order by t, co, kscore + cscore + sscore desc
  ), ins as (
    insert into jb_matches(lead_id, job_id, score, reason)
    select p_id, id, score, case when en then concat_ws(' · ', 'Fits your role', case when cscore>0 then 'In your city' end, case when remote then 'Remote' end)
                           else concat_ws(' · ', 'Encaja con tu puesto', case when cscore>0 then 'En tu ciudad' end, case when remote then 'Remoto' end) end
    from (select * from filtered order by score desc limit 40) f where score >= 35
    on conflict (lead_id, job_id) do update set score = case when jb_matches.ai_scored then jb_matches.score else excluded.score end where jb_matches.status = 'found'
    returning job_id)
  select coalesce(array_agg(job_id),'{}'), count(*) into kept, n from ins;
  delete from jb_matches m where m.lead_id = p_id and m.status = 'found' and m.user_feedback is null and not (m.job_id = any(kept)) and not exists (select 1 from jb_applications a where a.match_id = m.id);
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_match_on_done()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if new.last_step = 'done' and (old.last_step is distinct from 'done' or new.target_role is distinct from old.target_role) then
    update jb_leads set rematch_at = now() where id = new.id and rematch_at is null;
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_panel(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare l jb_leads; r jsonb; refc text := left(replace(p_id::text,'-',''),8);
begin
  select * into l from jb_leads where id=p_id;
  if not found then return null; end if;
  update jb_leads set panel_prev_seen_at = case when panel_seen_at is not null and panel_seen_at < now() - interval '30 minutes' then panel_seen_at else panel_prev_seen_at end, panel_seen_at = now() where id = p_id;
  select * into l from jb_leads where id = p_id;
  r := jsonb_build_object(
    'lead', jsonb_build_object('email', l.email, 'name', l.name, 'source', l.source, 'cv_filename', l.cv_filename, 'linkedin_url', l.linkedin_url,
        'work_mode', l.work_mode, 'cities', l.cities, 'target_role', l.target_role, 'seniority', l.seniority, 'plan', l.plan, 'languages', to_jsonb(jb_lead_langs(p_id)), 'chosen_languages', to_jsonb(l.languages), 'country', l.country, 'lang', l.lang,
        'paid', l.paid_at is not null, 'paid_at', l.paid_at, 'created_at', l.created_at, 'whatsapp', case when l.whatsapp is null then null else '•••' || right(l.whatsapp,3) end,
        'apply_consent', l.apply_consent_at is not null, 'apply_paused', coalesce(l.apply_paused,false),
        'ref', refc, 'referrals', (select count(*) from jb_leads x where x.utm->>'ref' = refc and x.email is not null and x.id <> p_id),
        'prev_seen', l.panel_prev_seen_at,
        'ai', case when l.profile is null then null else jsonb_build_object('headline', l.profile->'headline', 'summary', l.profile->'summary', 'roles', l.profile->'roles', 'skills', l.profile->'skills', 'years', l.profile->'years_experience') end,
        'ai_pending', exists (select 1 from jb_ai_queue q where q.lead_id=p_id and q.status in ('pending','running'))),
    'stats', jsonb_build_object(
        'found', (select count(*) from jb_matches where lead_id=p_id and status<>'hidden'),
        'applied', (select count(*) from jb_matches where lead_id=p_id and status in ('applied','interview','offer')),
        'interviews', (select count(*) from jb_matches where lead_id=p_id and status in ('interview','offer')),
        'month_interviews', (select count(*) from jb_matches where lead_id=p_id and status in ('interview','offer') and updated_at >= date_trunc('month', now())),
        'month_applied', (select count(*) from jb_applications where lead_id=p_id and status='applied' and applied_at >= date_trunc('month', now())),
        'queued', (select count(*) from jb_applications where lead_id=p_id and status in ('queued','ready')),
        'since_found', (select count(*) from jb_matches where lead_id=p_id and status<>'hidden' and l.panel_prev_seen_at is not null and created_at > l.panel_prev_seen_at),
        'since_applied', (select count(*) from jb_applications where lead_id=p_id and status='applied' and l.panel_prev_seen_at is not null and applied_at > l.panel_prev_seen_at)),
    'matches', coalesce((select jsonb_agg(x order by (x->>'rank')::int) from (
        select jsonb_build_object('id', m.id, 'rank', row_number() over (order by (m.user_feedback = 'like') desc nulls last, case m.status when 'interview' then 0 when 'offer' then 0 when 'applied' then 1 else 2 end, m.score desc, j.posted_at desc),
          'score', m.score, 'reason', m.reason, 'status', m.status, 'title', j.title, 'company', j.company, 'location', j.location,
          'remote', j.remote, 'url', j.url, 'posted_at', j.posted_at, 'job_lang', j.lang, 'source', j.source, 'salary', nullif(j.salary,''), 'feedback', m.user_feedback, 'is_new', l.panel_prev_seen_at is not null and m.created_at > l.panel_prev_seen_at, 'updated_at', m.updated_at, 'ai', m.ai_scored,
          'app', (select jsonb_build_object('status', a.status, 'letter', a.letter, 'applied_at', a.applied_at) from jb_applications a where a.match_id=m.id order by a.id desc limit 1)) x
        from jb_matches m join jb_jobs j on j.id=m.job_id where m.lead_id=p_id and m.status<>'hidden'
        order by m.score desc limit 300) s), '[]'::jsonb));
  return r;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_panel_consent(p_id uuid, p_on boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  update jb_leads set apply_consent_at = case when p_on then coalesce(apply_consent_at, now()) else apply_consent_at end,
                      apply_paused = not p_on, updated_at = now() where id = p_id;
  return found;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_panel_delete(p_id uuid, p_email text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'storage'
AS $function$
declare l jb_leads;
begin
  select * into l from jb_leads where id = p_id;
  if not found then return false; end if;
  if l.email is not null and lower(trim(coalesce(p_email,''))) <> lower(l.email) then return false; end if;
  begin
    delete from storage.objects where bucket_id = 'cvs' and name like p_id::text || '/%';
  exception when others then
    insert into jb_secrets(k, v) values ('cv_delete_pending_' || p_id::text, l.cv_path) on conflict (k) do nothing;
  end;
  delete from jb_events where lead_id = p_id;
  delete from jb_email_log where lead_id = p_id;
  delete from jb_ai_log where lead_id = p_id;
  delete from jb_leads where id = p_id;
  return true;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_panel_feedback(p_id uuid, p_match bigint, p_v text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if p_v not in ('like','dislike','clear','applied','interview','offer','rejected') then return false; end if;
  update jb_matches set
     user_feedback = case when p_v = 'clear' then null when p_v in ('applied','interview','offer') then 'like' when p_v='rejected' then user_feedback else p_v end,
     status = case when p_v = 'dislike' and status = 'found' then 'hidden'
                   when p_v = 'applied' and status in ('found','hidden') then 'applied'
                   when p_v in ('interview','offer','rejected') then p_v
                   when p_v = 'clear' and status = 'hidden' and user_feedback = 'dislike' then 'found' else status end,
     updated_at = now()
  where id = p_match and lead_id = p_id;
  return found;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_panel_link_request(p_email text, p_lang text DEFAULT 'es'::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare e text := lower(trim(coalesce(p_email, ''))); l record; en boolean; panel text; unsub text; html text; sent int := 0;
begin
  -- siempre devuelve true: no revela si el email está registrado
  if e !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then return true; end if;
  if (select count(*) from jb_email_log where kind = 'panel_link' and at > now() - interval '1 hour') >= 40 then return true; end if;
  if (select count(*) from jb_email_log where kind = 'panel_link' and lower(to_email) = e and at > now() - interval '1 hour') >= 3 then return true; end if;
  for l in select id, lang from jb_leads where lower(email) = e order by updated_at desc nulls last, created_at desc limit 3 loop
    en := coalesce(nullif(p_lang, ''), l.lang, 'es') = 'en';
    panel := 'https://jobersity.com/panel/' || l.id; unsub := panel || '?unsub=1';
    html := jb_email_wrap(case when en then 'en' else 'es' end,
      case when en then 'Your Jobersity dashboard' else 'Tu panel de Jobersity' end,
      case when en then '<p style="line-height:1.6">Someone (hopefully you) asked for the link to your dashboard. Use the button below to open it. Keep this email: the link is your private access.</p><p style="line-height:1.6;color:#6B7280;font-size:13px">If you did not ask for it, you can ignore this email.</p>'
           else '<p style="line-height:1.6">Alguien (esperamos que tú) ha pedido el enlace de tu panel. Usa el botón para abrirlo. Guarda este email: el enlace es tu acceso privado.</p><p style="line-height:1.6;color:#6B7280;font-size:13px">Si no lo has pedido tú, puedes ignorar este email.</p>' end,
      case when en then 'Open my dashboard' else 'Abrir mi panel' end, panel, unsub);
    perform jb_send_email(l.id, 'panel_link', e, case when en then 'Your Jobersity dashboard link' else 'El enlace de tu panel de Jobersity' end, html, unsub);
    sent := sent + 1;
  end loop;
  if sent = 0 then
    insert into jb_email_log(lead_id, kind, to_email, ok, error) values (null, 'panel_link', e, false, 'sin cuenta');
  end if;
  return true;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_panel_unsub(p_id uuid)
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  update jb_leads set email_opt_out = true where id = p_id returning true $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_panel_update(p_id uuid, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare clean jsonb;
begin
  if not exists (select 1 from jb_leads where id=p_id) then return null; end if;
  clean := jsonb_strip_nulls(jsonb_build_object('work_mode', case when p->>'work_mode' in ('remote','cities','both') then p->>'work_mode' end,
     'cities', p->'cities', 'target_role', p->'target_role', 'seniority', p->'seniority', 'languages', case when jsonb_typeof(p->'languages')='array' then p->'languages' end,
     'country', case when p->>'country' ~ '^[A-Za-z]{2}$' then upper(p->>'country') end));
  perform jb_save_lead(p_id, clean);
  update jb_matches set ai_scored = false where lead_id=p_id and status='found' and user_feedback is null;
  update jb_leads set rematch_at = now(), adzuna_at = null where id = p_id;
  return jsonb_build_object('queued', true);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_place_cc(p text, pref text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare t text := jb_place_norm(p); cc text; r extensions.http_response; j jsonb;
begin
  if t = '' then return null; end if;
  select code into cc from jb_country_names where name = t limit 1;
  if cc is not null then return cc; end if;
  select a.cc into cc from jb_place_alias a where t ~ a.key_rx limit 1;
  if cc is not null then return cc; end if;
  select c.cc into cc from jb_place_cache c where c.term = t || '|' || coalesce(upper(pref),'');
  if found then return cc; end if;
  begin
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS','5000');
    r := extensions.http_get('https://geocoding-api.open-meteo.com/v1/search?count=10&format=json&name=' || replace(t,' ','%20'));
    j := r.content::jsonb;
    select upper(e->>'country_code') into cc from jsonb_array_elements(j->'results') e where upper(e->>'country_code') = upper(pref) limit 1;
    if cc is null then cc := upper(j->'results'->0->>'country_code'); end if;
  exception when others then cc := null; end;
  insert into jb_place_cache(term, cc) values (t || '|' || coalesce(upper(pref),''), cc) on conflict (term) do update set cc = excluded.cc, at = now();
  return cc;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_place_norm(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'jobersity', 'extensions'
AS $function$
  select trim(regexp_replace(regexp_replace(lower(extensions.unaccent(coalesce(p,''))), '[^a-z0-9 ]', ' ', 'g'), '\s+', ' ', 'g'))
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_place_rx(p text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare t text := jb_place_norm(p); cc text; r text;
begin
  if t = '' then return null; end if;
  select code into cc from jb_country_names where name = t limit 1;
  if cc is not null then
    select string_agg(x, '|') into r from (
      select name x from jb_country_names where code = cc
      union select rx from jb_geo where code = cc) s;
    return r;
  end if;
  select a.rx into r from jb_place_alias a where t ~ a.key_rx limit 1;
  if r is not null then return r; end if;
  return t;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_profile_preview(p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$ select jsonb_build_object('ready', l.profile is not null, 'pending', exists (select 1 from jb_ai_queue q where q.lead_id=l.id and q.status in ('pending','running')), 'failed', exists (select 1 from jb_ai_queue q where q.lead_id=l.id and q.status='error') and l.profile is null, 'name', coalesce(l.name, l.profile->>'name'), 'headline', l.profile->>'headline', 'summary', l.profile->>'summary', 'roles', l.profile->'roles', 'skills', l.profile->'skills', 'seniority', l.profile->>'seniority', 'years', l.profile->'years_experience', 'location', l.profile->>'location', 'languages', l.profile->'languages', 'industries', l.profile->'industries') from jb_leads l where l.id = p_id $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_profile_ready(p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select jsonb_build_object('ready', l.profile is not null,
    'pending', exists (select 1 from jb_ai_queue q where q.lead_id=l.id and q.status in ('pending','running')),
    'failed', exists (select 1 from jb_ai_queue q where q.lead_id=l.id and q.status='error') and l.profile is null,
    'headline', l.profile->>'headline', 'roles', l.profile->'roles')
  from jb_leads l where l.id = p_id
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_public_stats()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare c record; begin
  select v into c from jb_secrets where k = 'public_stats';
  if c.v is not null then return c.v::jsonb; end if;
  return '{}'::jsonb;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_public_stats_refresh()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare r jsonb; begin
  r := jsonb_build_object('jobs', (select count(*) from jb_jobs), 'companies', (select count(distinct lower(company)) from jb_jobs),
    'spain', (select count(*) from jb_jobs where location ~* '(spain|españa|madrid|barcelona|valencia|sevilla|malaga|málaga|bilbao)'),
    'today', (select count(*) from jb_jobs where fetched_at > now() - interval '24 hours'),
    'interviews', (select count(*) from jb_matches m join jb_leads l on l.id=m.lead_id where m.status in ('interview','offer') and l.email not like '%@jobersity.com'),
    'applied', (select count(*) from jb_applications where status='applied'), 'remote', (select count(*) from jb_jobs where remote and coalesce(posted_at, now()) > now() - interval '60 days'));
  insert into jb_secrets(k, v) values ('public_stats', r::text) on conflict (k) do update set v = excluded.v, updated_at = now();
  return r; end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_queue_cv(p_id uuid, p_b64 text, p_media text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if p_media not in ('application/pdf','text/plain') then return false; end if;
  if length(p_b64) > 6500000 then return false; end if;
  if not exists (select 1 from jb_leads where id=p_id) then insert into jb_leads(id) values (p_id) on conflict do nothing; end if;
  if (select count(*) from jb_ai_queue where lead_id=p_id and created_at > now() - interval '1 hour') >= 3 then return false; end if;
  insert into jb_ai_queue(lead_id, kind, media_type, data_b64) values (p_id, 'cv', p_media, p_b64);
  return true;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_region_rx(p_region text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
 select case p_region when 'EU' then 'europe|european|emea|\meu\M|\meea\M|\mcet\M'
   when 'NA' then 'north america|americas|\mus timezones?\M'
   when 'LATAM' then 'latam|latin america|south america|central america|americas'
   when 'APAC' then 'apac|asia|oceania'
   when 'MEA' then 'emea|middle east|africa|mena' else '$^' end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_rematch_worker()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare r record; n int := 0; t0 timestamptz := clock_timestamp();
begin
  for r in select id from jb_leads where rematch_at is not null order by rematch_at limit 10 loop
    exit when clock_timestamp() - t0 > interval '45 seconds';
    begin perform jb_match_lead(r.id); exception when others then null; end;
    update jb_leads set rematch_at = null where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_robot_can_read(p_name text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select auth.uid() is not null and auth.uid()::text = (select v from jb_settings where k='robot_uid')
     and exists (select 1 from jb_applications ap join jb_leads l on l.id = ap.lead_id where l.cv_path = p_name and ap.robot_at > now() - interval '1 hour')
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_robot_next(p_token text, p_n integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare ids bigint[];
begin
  if not jb_robot_ok(p_token) then raise exception 'forbidden'; end if;
  select array_agg(id) into ids from (
    select ap.id from jb_applications ap join jb_leads l on l.id = ap.lead_id
    where ap.status = 'ready' and ap.robot_tries = 0 and (ap.robot_at is null or ap.robot_at < now() - interval '2 hours')
      and l.apply_consent_at is not null and not coalesce(l.apply_paused, false) and l.email is not null
    order by ap.ready_at nulls last, ap.id limit least(coalesce(p_n,10), 25) for update of ap skip locked) s;
  if ids is null then return '[]'; end if;
  update jb_applications set robot_at = now() where id = any(ids);
  return (select jsonb_agg(jsonb_build_object(
      'id', ap.id, 'url', j.url, 'source', j.source, 'title', j.title, 'company', j.company,
      'name', coalesce(nullif(l.name,''), l.profile->>'name'), 'email', l.email, 'phone', l.whatsapp, 'linkedin', l.linkedin_url,
      'city', split_part(coalesce(l.cities,''), ',', 1), 'country', l.country, 'cv_path', l.cv_path, 'cv_filename', l.cv_filename,
      'letter', ap.letter, 'answers', ap.answers))
    from jb_applications ap join jb_leads l on l.id = ap.lead_id join jb_jobs j on j.id = ap.job_id where ap.id = any(ids));
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_robot_ok(p_token text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select p_token is not null and length(p_token) > 20 and p_token = (select v from jb_secrets where k='robot_token')
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_robot_result(p_token text, p_app bigint, p_status text, p_note text DEFAULT NULL::text, p_final_url text DEFAULT NULL::text, p_ats text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare mid bigint;
begin
  if not jb_robot_ok(p_token) then raise exception 'forbidden'; end if;
  if p_status = 'applied' then
    update jb_applications set status='applied', applied_at=now(), sent_by='robot', robot_note=left(p_note,500), final_url=coalesce(p_final_url, final_url), ats=p_ats, robot_tries=robot_tries+1
     where id=p_app and status='ready' returning match_id into mid;
    update jb_matches set status='applied', updated_at=now() where id=mid and status='found';
  else
    -- no se pudo: queda para una persona, con el motivo y el enlace final
    update jb_applications set robot_tries=robot_tries+1, robot_note=left(p_note,500), final_url=coalesce(p_final_url, final_url), ats=p_ats where id=p_app;
  end if;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_salary_eur(p_salary text, p_location text DEFAULT NULL::text)
 RETURNS numeric
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
-- máximo anual de la banda en EUR; null si no es fiable (por horas, moneda mal etiquetada, formato raro)
declare r text[]; lo numeric; hi numeric; fx numeric; per text; k numeric := 1;
begin
  r := regexp_match(coalesce(p_salary,''), '^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\s*([A-Z]{3})(.*)$');
  if r is null then return null; end if;
  lo := r[1]::numeric; hi := r[2]::numeric; per := lower(coalesce(r[4],''));
  if r[3]='EUR' and coalesce(p_location,'') ~* '(south africa|india|mexico|méxico|brazil|brasil|singapore|australia|new zealand|canada|united kingdom|poland|switzerland)' then return null; end if;
  fx := case r[3] when 'EUR' then 1 when 'USD' then 0.86 when 'GBP' then 1.15 when 'CHF' then 1.07 when 'CAD' then 0.62 when 'AUD' then 0.57
        when 'NZD' then 0.52 when 'SGD' then 0.66 when 'DKK' then 0.134 when 'SEK' then 0.09 when 'PLN' then 0.23 else null end;
  if fx is null or hi <= 0 then return null; end if;
  if per ~ '(mes|month)' then k := 12; elsif hi < 1000 then return null; end if;  -- por horas: no cuenta como sueldo
  lo := lo*k; hi := hi*k;
  if lo > 0 and hi > lo*4 then hi := lo*2; end if;
  return round(hi*fx);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_save_lead(p_id uuid, p jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  insert into jb_leads(id) values (p_id) on conflict (id) do nothing;
  update jb_leads set
    source = coalesce(p->>'source', source),
    linkedin_url = coalesce(left(p->>'linkedin_url',300), linkedin_url),
    cv_path = coalesce(left(p->>'cv_path',300), cv_path),
    cv_filename = coalesce(left(p->>'cv_filename',200), cv_filename),
    email = coalesce(lower(left(p->>'email',200)), email),
    whatsapp = coalesce(left(p->>'whatsapp',40), whatsapp),
    work_mode = coalesce(p->>'work_mode', work_mode),
    cities = coalesce(case when p->>'cities' = lower(p->>'cities') then initcap(left(p->>'cities',300)) else left(p->>'cities',300) end, cities),
    target_role = coalesce(left(p->>'target_role',200), target_role),
    seniority = coalesce(left(p->>'seniority',40), seniority),
    languages = case when jsonb_typeof(p->'languages')='array' then (select array_agg(distinct left(lower(v),5)) from jsonb_array_elements_text(p->'languages') v limit 12) else languages end,
    name = coalesce(left(p->>'name',120), name),
    min_salary_eur = case when (p->>'min_salary_eur') ~ '^\d{1,7}$' then least((p->>'min_salary_eur')::int, 1000000) else min_salary_eur end,
    plan = case when paid_at is not null then plan else coalesce(p->>'plan', plan) end,
    pro_clicked_at = case when (p->>'pro_clicked')='true' then coalesce(pro_clicked_at, now()) else pro_clicked_at end,
    lang = coalesce(left(p->>'lang',10), lang),
    country = coalesce(left(p->>'country',10), country),
    last_step = coalesce(left(p->>'last_step',20), last_step),
    consent_at = case when (p->>'consent')='true' and consent_at is null then now() else consent_at end,
    apply_consent_at = case when (p->>'apply_consent')='true' and apply_consent_at is null then now() else apply_consent_at end,
    utm = coalesce(p->'utm', utm),
    referrer = coalesce(left(p->>'referrer',300), referrer),
    updated_at = now()
  where id = p_id;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_search_jobs(p_q text, p_where text DEFAULT NULL::text, p_limit integer DEFAULT 8)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare kw text[]; rx text; wrx text; lim int := least(greatest(coalesce(p_limit,8),1),40); r jsonb; wnorm text;
begin
  kw := jb_keywords(left(coalesce(p_q,''),80));
  if array_length(kw,1) is null then return '[]'::jsonb; end if;
  rx := '(' || array_to_string(array(select regexp_replace(k,'([.+*?^$()\[\]{}|\\])','\\\1','g') from unnest(kw[1:8]) k),'|') || ')';
  wnorm := nullif(trim(lower(unaccent(coalesce(p_where,'')))),'');
  if wnorm in ('remote','remoto','remota') then wnorm := null; wrx := 'REMOTE';
  elsif wnorm is not null then wrx := regexp_replace(wnorm,'([.+*?^$()\[\]{}|\\])','\\\1','g'); end if;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into r from (
    select jsonb_build_object('id', j.id, 'title', j.title, 'company', j.company, 'location', j.location, 'remote', j.remote,
      'posted_at', j.posted_at, 'source', j.source, 'salary', nullif(j.salary,''),
      'score', least(96, 62 + 8 * (select count(*) from unnest(kw[1:8]) k where j.norm like '%'||k||'%')::int
                + case when j.posted_at > now() - interval '3 days' then 6 else 0 end)) x
    from jb_jobs j
    where j.norm ~ rx
      and (wrx is null or (wrx = 'REMOTE' and j.remote) or (wrx <> 'REMOTE' and (unaccent(lower(coalesce(j.location,''))) ~ wrx)))
      and coalesce(j.posted_at, now()) > now() - interval '60 days'
    order by (select count(*) from unnest(kw[1:8]) k where j.norm like '%'||k||'%') desc, j.posted_at desc nulls last
    limit lim) s;
  return r;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_send_email(p_lead uuid, p_kind text, p_to text, p_subject text, p_html text, p_unsub text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare k text; s text; r extensions.http_response; body jsonb;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name='jb_resend_key' order by created_at desc limit 1;
  select decrypted_secret into s from vault.decrypted_secrets where name='jb_claude_proxy_secret' order by created_at desc limit 1;
  if k is null and s is null then return false; end if;
  body := jsonb_build_object('from', 'Jobersity <hello@jobersity.com>', 'reply_to', 'hello@jobersity.com', 'to', jsonb_build_array(p_to),
     'subject', p_subject, 'html', p_html, 'headers', jsonb_build_object('List-Unsubscribe', '<' || p_unsub || '>'));
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '15000');
  if k is not null then
    r := extensions.http(('POST', 'https://api.resend.com/emails', array[extensions.http_header('Authorization', 'Bearer ' || k)], 'application/json', body::text)::extensions.http_request);
  else
    r := extensions.http(('POST', 'https://oykcsmextclpdnugixqz.supabase.co/functions/v1/jobersity-email', array[extensions.http_header('x-jb-secret', s)], 'application/json', jsonb_build_object('email', body)::text)::extensions.http_request);
  end if;
  insert into jb_email_log(lead_id, kind, to_email, ok, error, resend_id)
  values (p_lead, p_kind, p_to, r.status between 200 and 299, case when r.status not between 200 and 299 then left(r.content, 400) end,
          case when r.status between 200 and 299 then r.content::jsonb->>'id' end);
  return r.status between 200 and 299;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_stem_rx(k text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case when length(k) >= 6 and length(regexp_replace(k, '(ings|ing|ers|er|ments|ment|ions|ion|ists|ist|ors|or|s)$', '')) >= 4
    then '\m' || regexp_replace(regexp_replace(k, '(ings|ing|ers|er|ments|ment|ions|ion|ists|ist|ors|or|s)$', ''), '([.+#])', '\\\1', 'g')
    else '\m' || regexp_replace(k, '([.+#])', '\\\1', 'g') || '\M' end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_strip(h text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select left(regexp_replace(regexp_replace(coalesce(h,''), '<[^>]+>', ' ', 'g'), '\s+', ' ', 'g'), 6000)
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_track(p_id uuid, p_name text, p_props jsonb DEFAULT NULL::jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
begin
  if p_name !~ '^[a-z0-9_]{2,40}$' then return; end if;
  if (select count(*) from jb_events where lead_id = p_id and at > now() - interval '1 minute') > 40 then return; end if;
  insert into jb_events(lead_id, name, props) values (p_id, p_name, case when p_props is null then null when length(p_props::text) > 2000 then null else p_props end);
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_trim_jobs()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
declare n int; m int; nl int; spoken text[];
begin
  delete from jb_jobs where id in (
    select j.id from jb_jobs j where j.source='himalayas'
      and j.id not in (select id from jb_jobs where source='himalayas' order by posted_at desc nulls last limit 6000)
      and not exists (select 1 from jb_matches mm where mm.job_id=j.id)
    limit 4000);
  get diagnostics n = row_count;
  delete from jb_jobs j where j.source='adzuna' and j.posted_at < now() - interval '14 days'
    and not exists (select 1 from jb_matches mm where mm.job_id=j.id and (mm.status <> 'found' or mm.user_feedback is not null));
  get diagnostics m = row_count;
  delete from jb_jobs j where j.source in ('themuse','wwr','workingnomads','getonboard','tecnoempleo','devit') and j.fetched_at < now() - interval '3 days' and j.posted_at < now() - interval '45 days'
    and not exists (select 1 from jb_matches mm where mm.job_id=j.id and (mm.status <> 'found' or mm.user_feedback is not null));
  select array_agg(distinct x) into spoken from (select unnest(jb_lead_langs(id)) x from jb_leads where email is not null union select 'es' union select 'en') s;
  delete from jb_jobs j where j.lang is not null and not (j.lang = any(spoken))
    and not exists (select 1 from jb_matches mm where mm.job_id=j.id);
  get diagnostics nl = row_count;
  insert into jb_settings as st (k, v) values ('trim_last', (n+m+nl)::text || ' @ ' || now()) on conflict (k) do update set v=excluded.v;
  return n + m + nl;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_unhtml(s text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select jb_strip(replace(replace(replace(replace(replace(replace(coalesce(s,''),'&lt;','<'),'&gt;','>'),'&quot;','"'),'&#39;',''''),'&nbsp;',' '),'&amp;','&')) $function$;

CREATE OR REPLACE FUNCTION jobersity.jb_words(p text)
 RETURNS text[]
 LANGUAGE sql
 STABLE
 SET search_path TO 'jobersity', 'extensions'
AS $function$
  select coalesce(array_agg(distinct t), '{}') from (
    select lower(extensions.unaccent(t)) t from regexp_split_to_table(coalesce(p,''), '[^[:alnum:]áéíóúñü+#]+') t
  ) z where length(t) >= 2 and t not in ('de','del','la','el','en','y','o','the','and','of','for','con','para','los','las','un','una','junior','senior','jr','sr','intermedio','mid','manager','a','to','in')
$function$;

CREATE OR REPLACE FUNCTION jobersity.jb_xt(x xml, path text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select nullif(trim(regexp_replace((xpath(path || '/text()', x))[1]::text, '^\s*<!\[CDATA\[(.*)\]\]>\s*$', '\1', 's')), '')
$function$;

CREATE OR REPLACE FUNCTION jobersity.px_adzuna_work()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare q record; n int := 0;
begin
  for q in select * from px_adzuna_queue where done_at is null order by at limit 4 loop
    begin perform jb_adzuna_search(q.country, q.what, q.where_, 1); exception when others then null; end;
    update px_adzuna_queue set done_at = now() where country = q.country and what = q.what and where_ = q.where_;
    n := n + 1;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.px_company_jobs(p_company text, p_limit integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$
  select coalesce(jsonb_agg(x), '[]'::jsonb) from (select jsonb_build_object('id', id, 'title', title, 'company', company, 'location', location, 'remote', remote, 'salary', nullif(salary,''), 'url', url, 'posted_at', coalesce(posted_at, fetched_at)) x
  from jb_jobs where lower(company) = lower(p_company) and coalesce(posted_at, fetched_at) > now() - interval '30 days' order by coalesce(posted_at, fetched_at) desc limit least(coalesce(p_limit,10),30)) s
$function$;

CREATE OR REPLACE FUNCTION jobersity.px_job_detail(p_id bigint)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
  select jsonb_build_object('id', id, 'title', title, 'company', company, 'location', location, 'remote', remote, 'salary', salary, 'url', url, 'posted_at', posted_at,
    'emails', (select coalesce(jsonb_agg(distinct m[1]), '[]'::jsonb) from regexp_matches(coalesce(description,''), '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})', 'g') m where m[1] !~* '(noreply|no-reply|example\.|sentry|wixpress|@2x)'),
    'description', left(regexp_replace(jb_unhtml(coalesce(description,'')), '[ \t]+', ' ', 'g'), 7000)) from jb_jobs where id = p_id
$function$;

CREATE OR REPLACE FUNCTION jobersity.px_jobs_search(p_terms text[], p_where text DEFAULT NULL::text, p_remote boolean DEFAULT NULL::boolean, p_since timestamp with time zone DEFAULT NULL::timestamp with time zone, p_limit integer DEFAULT 40, p_country text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare kw text[] := '{}'; t text; wrx text; wnorm text; lim int := least(greatest(coalesce(p_limit,40),1),60); r jsonb; n int; crx text;
begin
  foreach t in array coalesce(p_terms,'{}'::text[]) loop kw := kw || px_words(array_to_string(jb_keywords(left(t,80)), ' ')); end loop;
  select coalesce(array_agg(k),'{}') into kw from (select distinct k from unnest(kw) k where length(k) >= 2 limit 16) z;
  if coalesce(array_length(kw,1),0) = 0 then return '[]'::jsonb; end if;
  wnorm := nullif(trim(lower(unaccent(coalesce(p_where,'')))),'');
  if wnorm is not null then wrx := regexp_replace(wnorm,'([.+*?^$()\[\]{}|\\])','\\\1','g'); end if;
  crx := '(worldwide|anywhere|global|europe|emea|' || case lower(coalesce(p_country,'')) when 'es' then 'spain|espana' when 'gb' then 'united kingdom|uk|england' when 'de' then 'germany|deutschland' when 'fr' then 'france' when 'it' then 'italy|italia' when 'pt' then 'portugal' when 'nl' then 'netherlands' when 'dk' then 'denmark|danmark' when 'us' then 'united states|usa' else 'zzzz' end || ')';
  with c as (
    select l.id, l.tw, l.w, l.loc, l.pa from px_jobs_lite l
    where l.w && kw and l.pa > coalesce(p_since, now() - interval '45 days')
      and (wrx is null or (coalesce(p_remote,false) and l.remote) or l.loc ~ wrx)
      and (p_remote is not true or wrx is not null or l.remote)
    order by l.pa desc limit 1500
  ), s as (
    select c.id, c.pa, (select count(*) from unnest(c.w) x where x = any(kw))::int + 2 * (select count(*) from unnest(c.tw) x where x = any(kw))::int
      + case when wrx is not null and c.loc ~ wrx then 4 when c.loc ~ crx then 1 else -2 end m
    from c order by 3 desc, c.pa desc limit lim * 3
  ), s2 as (
    select distinct on (lower(j.title), lower(coalesce(j.company,''))) s.id, s.pa, s.m
    from s join jb_jobs j on j.id = s.id order by lower(j.title), lower(coalesce(j.company,'')), s.m desc, s.pa desc
  ), s3 as (select * from s2 order by m desc, pa desc limit lim)
  select coalesce(jsonb_agg(jsonb_build_object('id', j.id, 'title', j.title, 'company', j.company, 'location', j.location, 'remote', j.remote,
      'salary', nullif(j.salary,''), 'url', j.url, 'posted_at', s.pa, 'source', j.source, 'm', s.m,
      'reposts', (select count(*) from jb_jobs j2 where lower(j2.title) = lower(j.title) and coalesce(j2.company,'') = coalesce(j.company,'') and coalesce(j2.posted_at, j2.fetched_at) > now() - interval '90 days'),
      'middleman', coalesce(j.company,'') ~* '(remotejobsone|jobgether|crossover|braintrust|toptal|turing|mercor|outlier|jooble|talent\.com|jobleads|lensa)',
      'snippet', left(regexp_replace(jb_unhtml(left(coalesce(j.description,''), 1200)), '\s+', ' ', 'g'), 320)) order by s.m desc, s.pa desc), '[]'::jsonb)
  into r from s3 s join jb_jobs j on j.id = s.id;
  if p_country is not null and wnorm is not null then
    select count(*) into n from jsonb_array_elements(r) e where unaccent(lower(coalesce(e->>'location',''))) ~ wrx;
    if n < 15 then
      insert into px_adzuna_queue(country, what, where_) values (lower(left(p_country,2)), left(coalesce(p_terms[1],''),80), left(p_where,60))
      on conflict (country, what, where_) do update set at = now(), done_at = case when px_adzuna_queue.done_at < now() - interval '1 day' then null else px_adzuna_queue.done_at end;
    end if;
  end if;
  return r;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.px_jobs_stats()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'jobersity'
AS $function$ select jb_public_stats() $function$;

CREATE OR REPLACE FUNCTION jobersity.px_lite_refresh(p_full boolean DEFAULT false)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'jobersity', 'extensions'
AS $function$
declare n int;
begin
  insert into px_jobs_lite (id, tw, w, loc, remote, pa)
  select j.id, px_words(j.title), px_words(coalesce(j.title,'') || ' ' || coalesce(j.norm,'') || ' ' || coalesce(j.tags,'')), lower(unaccent(coalesce(j.location,''))), j.remote, coalesce(j.posted_at, j.fetched_at)
  from jb_jobs j
  where coalesce(j.posted_at, j.fetched_at) > now() - interval '45 days' and (p_full or j.fetched_at > now() - interval '30 minutes')
  on conflict (id) do update set tw = excluded.tw, w = excluded.w, loc = excluded.loc, remote = excluded.remote, pa = excluded.pa;
  get diagnostics n = row_count;
  delete from px_jobs_lite l where l.pa < now() - interval '45 days' or not exists (select 1 from jb_jobs j where j.id = l.id);
  return n;
end $function$;

CREATE OR REPLACE FUNCTION jobersity.px_words(t text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'jobersity', 'extensions'
AS $function$
  select coalesce(array_agg(distinct x), '{}') from regexp_split_to_table(lower(extensions.unaccent(coalesce(t,''))), '[^a-z0-9+#]+') x where length(x) >= 2
$function$;