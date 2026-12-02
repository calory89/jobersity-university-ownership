-- Equinox Investment Group · Agencia de recruiting (clientes en EE. UU.)
-- Señales de contratación -> empresas -> puntuación 0-100 -> persona que decide -> mensajes -> CRM

create table if not exists jobersity.ag_prospects (
  id bigserial primary key,
  company text not null,
  company_key text not null unique,
  website text,
  industry text,
  size text,
  hq text,
  signals jsonb not null default '[]',
  top_signal text,
  open_roles int not null default 0,
  recruiter_roles int not null default 0,
  contract_recruiter_roles int not null default 0,
  depts int not null default 0,
  urgent boolean not null default false,
  newest_signal timestamptz,
  segment text,
  score int not null default 0,
  score_parts jsonb,
  dm_name text, dm_title text, dm_linkedin text, dm_email text,
  dm_email_verified boolean not null default false,
  dm_source text, dm_status text not null default 'pending', dm_checked_at timestamptz,
  msgs jsonb, msgs_at timestamptz,
  status text not null default 'new',
  track text not null default 'agency',
  invited_at timestamptz, connected_at timestamptz, last_touch_at timestamptz,
  next_followup date, replied_at timestamptz, meeting_at timestamptz,
  value_usd numeric, notes text,
  manual boolean not null default false,
  first_seen timestamptz not null default now(),
  refreshed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);
create index if not exists ag_prospects_score on jobersity.ag_prospects(score desc);
create index if not exists ag_prospects_status on jobersity.ag_prospects(status);
alter table jobersity.ag_prospects enable row level security;

create table if not exists jobersity.ag_log (
  id bigserial primary key,
  prospect_id bigint references jobersity.ag_prospects(id) on delete cascade,
  at timestamptz not null default now(),
  by_email text,
  kind text not null,
  note text
);
create index if not exists ag_log_p on jobersity.ag_log(prospect_id, at desc);
alter table jobersity.ag_log enable row level security;

-- ¿Oferta en EE. UU.?
create or replace function jobersity.ag_is_us(p_loc text, p_remote boolean)
 returns boolean language sql immutable as $$
  select coalesce(p_loc,'') ~* '(united states|\musa\M|\mu\.s\.|america)'
      or coalesce(p_loc,'') ~ ',\s*(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\M'
      or coalesce(p_loc,'') ~* '\m(new york|san francisco|chicago|austin|boston|seattle|los angeles|miami|denver|atlanta|dallas|houston|phoenix|philadelphia|san diego|san jose|nashville|charlotte|raleigh|portland|minneapolis|detroit|salt lake city|tampa|orlando|pittsburgh|columbus|indianapolis|washington, d)'
$$;

-- Empresas que son agencias o competidores (no son clientes)
create or replace function jobersity.ag_is_agency(p_company text)
 returns boolean language sql immutable as $$
  select coalesce(p_company,'') ~* '(staffing|recruit|talent (partners|solutions|group)|search (group|partners)|headhunt|robert half|randstad|adecco|manpower|kelly services|insight global|teksystems|kforce|aerotek|allegis|hays|michael page|korn ferry|heidrick|spencer stuart|cybercoders|jobot|motion recruitment|apex systems|modis|akkodis|beacon hill|lhh|hirequest|nextopp|micro1|crossover|toptal|jobs?\M|careers?\M)'
$$;

-- Recalcula prospectos a partir de las ofertas de los últimos 60 días
create or replace function jobersity.ag_refresh()
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare n_new int := 0; n_upd int := 0;
begin
  with j as (
    select jj.*, lower(regexp_replace(trim(jj.company), '[^a-zA-Z0-9]+', '', 'g')) ckey,
      (jj.title ~* '(recruit|talent acqui|sourcer|sourcing specialist|people partner.*hiring)') is_rec,
      (jj.title ~* '(recruit|talent acqui|sourcer)' and (jj.title ~* '(contract|contractor|temp\M|temporary|part[- ]?time|fractional|freelance|interim|hourly|1099|consultant)'
         or coalesce(jj.job_type,'') ~* '(contract|temp|part)')) is_crec,
      (coalesce(jj.description,'') ~* '(urgent|immediate(ly)? (need|start|hire)|asap|backlog|high[- ]volume|hiring surge|rapid(ly)? (grow|scal|expan)|seasonal hiring|new (location|office|store|facility)|ramp[- ]up|hypergrowth|series [a-e]\M|recently (raised|funded))') is_urgent
    from jb_jobs jj
    where jj.posted_at > now() - interval '60 days'
      and coalesce(trim(jj.company),'') <> ''
      and ag_is_us(jj.location, jj.remote)
      and not ag_is_agency(jj.company)
  ), c as (
    select ckey, max(company) company,
      count(*) open_roles,
      count(*) filter (where is_rec) rec,
      count(*) filter (where is_crec) crec,
      count(distinct coalesce(nullif(category,''), split_part(lower(title), ' ', 1))) depts,
      bool_or(is_urgent) urgent,
      max(posted_at) newest,
      max(case when is_rec then posted_at end) newest_rec,
      string_agg(distinct coalesce(nullif(category,''), null), ', ') cats,
      (array_agg(location order by posted_at desc))[1] loc,
      coalesce(jsonb_agg(jsonb_build_object('type', case when is_crec then 'contract_recruiter' when is_rec then 'recruiter' when is_urgent then 'urgent' else 'opening' end,
          'title', title, 'url', url, 'date', posted_at::date, 'source', source, 'location', location)
          order by is_crec desc, is_rec desc, is_urgent desc, posted_at desc) filter (where is_rec or is_urgent), '[]'::jsonb) sig,
      coalesce(jsonb_agg(jsonb_build_object('title', title, 'url', url, 'date', posted_at::date) order by posted_at desc) filter (where not is_rec), '[]'::jsonb) other
    from j group by ckey
  ), s as (
    select c.*,
      case when crec > 0 then 35 when rec > 0 then 18 else 0 end p_signal,
      case when open_roles >= 50 then 20 when open_roles >= 25 then 15 when open_roles >= 10 then 10 when open_roles >= 5 then 5 else 0 end p_volume,
      case when depts >= 4 then 10 when depts >= 2 then 5 else 0 end p_depts,
      case when urgent then 10 else 0 end p_urgent,
      case when greatest(coalesce(newest_rec, newest)) > now() - interval '7 days' then 10 when greatest(coalesce(newest_rec, newest)) > now() - interval '21 days' then 6 when greatest(coalesce(newest_rec, newest)) > now() - interval '45 days' then 3 else 0 end p_recency,
      case when (coalesce(cats,'') || ' ' || company || ' ' || sig::text) ~* '(saas|software|tech|engineer|developer|fintech|finance|accounting|account|real estate|property|sales|account executive|sdr|bdr|go[- ]to[- ]market|retail|store|automotive|marketing)' then 10 else 0 end p_fit
    from c
    where rec > 0 or open_roles >= 15
  ), up as (
    insert into ag_prospects as p (company, company_key, industry, hq, signals, top_signal, open_roles, recruiter_roles, contract_recruiter_roles, depts, urgent, newest_signal, segment, score, score_parts)
    select company, ckey, nullif(cats,''), loc,
      (sig || (case when jsonb_array_length(sig) < 3 then (select coalesce(jsonb_agg(jsonb_build_object('type','opening','title', o->>'title','url', o->>'url','date', o->>'date')), '[]'::jsonb) from (select o from jsonb_array_elements(other) o limit 5) z) else '[]'::jsonb end)),
      case when crec > 0 then 'Busca recruiter por contrato/temporal (' || crec || ')' when rec > 0 then 'Busca recruiter / talent acquisition (' || rec || ')' else open_roles || ' ofertas abiertas en ' || depts || ' áreas' end,
      open_roles, rec, crec, depts, urgent, coalesce(newest_rec, newest),
      case when crec > 0 then 'contract_recruiter' when open_roles >= 25 and urgent then 'urgent_multi' when rec >= 2 or open_roles >= 100 then 'large_ta' when open_roles >= 15 then 'high_growth' else 'smb' end,
      least(100, p_signal + p_volume + p_depts + p_urgent + p_recency + p_fit),
      jsonb_build_object('señal', p_signal, 'volumen', p_volume, 'áreas', p_depts, 'urgencia', p_urgent, 'recencia', p_recency, 'encaje', p_fit, 'decisor', 0)
    from s
    on conflict (company_key) do update set
      signals = excluded.signals, top_signal = excluded.top_signal, open_roles = excluded.open_roles,
      recruiter_roles = excluded.recruiter_roles, contract_recruiter_roles = excluded.contract_recruiter_roles,
      depts = excluded.depts, urgent = excluded.urgent, newest_signal = excluded.newest_signal,
      segment = excluded.segment, industry = coalesce(p.industry, excluded.industry), hq = coalesce(p.hq, excluded.hq),
      score = least(100, (excluded.score) + case when p.dm_status = 'found' then 5 else 0 end),
      score_parts = excluded.score_parts || jsonb_build_object('decisor', case when p.dm_status = 'found' then 5 else 0 end),
      refreshed_at = now()
    returning (xmax = 0) ins
  )
  select count(*) filter (where ins), count(*) filter (where not ins) into n_new, n_upd from up;
  insert into jb_settings(k, v) values ('ag_last_refresh', now()::text) on conflict (k) do update set v = excluded.v;
  return jsonb_build_object('nuevos', n_new, 'actualizados', n_upd);
end $$;

-- Datos verificados de Lisa (de su LinkedIn, 2-dic-2026). La IA solo puede usar esto.
create or replace function jobersity.ag_lisa_facts()
 returns text language sql immutable as $$
 select 'Sender: Lisa Mikolajewicz, Talent Acquisition Partner at Equinox Investment Group (flexible recruiting support for U.S. employers, starting at 10 hours per week). Verified background you MAY mention: about 10 years in recruiting and HR; Talent Acquisition Manager at Robert Half (2021-2023), led an Accounting & Finance recruiting team, 30% faster time-to-fill, 100+ client relationships (Big 4, banking, hedge funds), 4 large-scale hiring projects in financial services, real estate and legal; independent global full-cycle recruiter 2023-2025 across tech, accounting & finance and real estate, mid-level to C-suite; cut a real estate client''s time-to-fill from 8-10 weeks to 4-6 weeks by standardizing process and ATS workflows; built hiring from scratch for an early-stage SaaS startup with a 12-month hiring roadmap; currently a part-time fractional recruiter for U.S. clients in automotive technology and retail (sales / GTM recruiting); earlier HR at Kraft Heinz. Do NOT name any client company. Do NOT invent clients, numbers, certifications or results beyond this list.'
$$;

-- Escribe los 5 mensajes + email para un prospecto
create or replace function jobersity.ag_draft(p_id bigint)
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare p ag_prospects; txt text; out jsonb; sys text; seg_es text;
begin
  select * into p from ag_prospects where id = p_id;
  if p.id is null then raise exception 'no existe'; end if;
  seg_es := case p.segment when 'contract_recruiter' then 'company advertising a contract/temporary/part-time recruiter role'
    when 'urgent_multi' then 'company with many urgent openings across departments'
    when 'large_ta' then 'larger company with an internal talent acquisition team'
    when 'high_growth' then 'high-growth company hiring across several teams'
    else 'small or midsize business' end;
  sys := 'You write LinkedIn and email outreach for a recruiting business. ' || ag_lisa_facts() ||
   ' Rules: warm, plain, peer-to-peer American English; no hype, no emojis, no exclamation marks; never promise hiring outcomes; never assume they want an outside provider (offer, do not presume); reference the real hiring signal given; if a decision-maker first name is given use it, otherwise no name. ' ||
   'Return ONLY valid JSON with keys: connect (LinkedIn connection note, max 190 characters), m2 (thank-you + one-line intro, max 450 chars, send after they accept), m3 (value: flexible support for hiring surges, sourcing, supplementing the internal team, can start at 10 hours/week, one relevant proof point from the verified background, max 600 chars, send ~4 days later), m4 (refers specifically to their signal, e.g. the contract recruiter posting or the number of open roles, asks a light question, max 500 chars, send ~5 days later), m5 (polite low-pressure close that leaves the door open, max 350 chars, send ~7 days later), email_subject (max 60 chars, lowercase-style, no clickbait), email_body (cold email for a verified business email, max 120 words, includes a one-line opt-out sentence at the end), apply_note (only if they advertise a contract/part-time recruiter role: a 3-sentence note Lisa can paste when applying as an independent contractor through Equinox Investment Group; else empty string), angle (one short sentence in Spanish explaining the angle used).';
  txt := jb_claude(sys, jsonb_build_array(jsonb_build_object('type','text','text',
     'Company: ' || p.company || E'\nSegment: ' || seg_es || E'\nMain signal: ' || coalesce(p.top_signal,'') ||
     E'\nOpen roles found (U.S.): ' || p.open_roles || E'\nRecruiting roles open: ' || p.recruiter_roles ||
     E'\nExamples: ' || left((select string_agg((s->>'title') || coalesce(' (' || (s->>'date') || ')', ''), '; ') from (select s from jsonb_array_elements(p.signals) s limit 6) z), 700) ||
     E'\nDecision-maker: ' || coalesce(p.dm_name || ', ' || coalesce(p.dm_title,''), 'unknown'))), 1600, 'claude-haiku-4-5-20251001');
  txt := regexp_replace(regexp_replace(txt, '^[^{]*', ''), '[^}]*$', '');
  out := txt::jsonb;
  if length(coalesce(out->>'connect','')) > 200 then out := jsonb_set(out, '{connect}', to_jsonb(left(out->>'connect', 197) || '...')); end if;
  update ag_prospects set msgs = out, msgs_at = now(), status = case when status = 'new' then 'ready' else status end, updated_at = now() where id = p_id;
  return out;
end $$;

-- Busca a la persona que decide (web pública). Nunca se inventa: si no está seguro, not_found.
create or replace function jobersity.ag_find_dm(p_id bigint)
 returns jsonb language plpgsql security definer set search_path to 'jobersity', 'extensions' as $$
declare p ag_prospects; t jsonb; r extensions.http_response; j jsonb; txt text; out jsonb;
begin
  select * into p from ag_prospects where id = p_id;
  t := jb_claude_target(); if t is null then raise exception 'sin clave'; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '120000');
  r := extensions.http(('POST', t->>'url', jb_http_hdrs(t->'headers'), 'application/json',
    jsonb_build_object('model','claude-haiku-4-5-20251001','max_tokens',900,
      'tools', jsonb_build_array(jsonb_build_object('type','web_search_20250305','name','web_search','max_uses',3)),
      'system', 'You find, from PUBLIC web pages only, the single best person to contact about outsourced recruiting at a U.S. company. Priority: VP/Head/Director of Talent Acquisition, then HR Director/VP HR/CHRO, then Talent Acquisition Manager or Recruiting Manager; for companies under ~100 employees the COO or founder. The person must CURRENTLY work at that exact company. Also give the company website domain, industry and approximate employee count if found. Never guess a name or URL. Return ONLY JSON: {"name":"","title":"","linkedin_url":"","source_url":"","website":"","industry":"","employees":"","confidence":"high|low"}. If you are not sure, use empty strings and confidence "low".',
      'messages', jsonb_build_array(jsonb_build_object('role','user','content','Company: ' || p.company || ' (hiring in the U.S.; example role: ' || coalesce(p.signals->0->>'title','') || ')')))::text)::extensions.http_request);
  j := r.content::jsonb;
  if r.status <> 200 then raise exception 'Claude % %', r.status, left(coalesce(j->'error'->>'message', r.content), 300); end if;
  select string_agg(c->>'text', '') into txt from jsonb_array_elements(j->'content') c where c->>'type'='text';
  insert into jb_ai_log(kind, ok, ms, input_tokens, output_tokens) values ('ag_dm', true, 0, (j->'usage'->>'input_tokens')::int, (j->'usage'->>'output_tokens')::int);
  begin out := regexp_replace(regexp_replace(txt, '^[^{]*', ''), '[^}]*$', '')::jsonb; exception when others then out := '{}'::jsonb; end;
  if out->>'confidence' = 'high' and coalesce(out->>'name','') <> '' and coalesce(out->>'linkedin_url','') ~* 'linkedin\.com/in/' then
    update ag_prospects set dm_name = out->>'name', dm_title = nullif(out->>'title',''), dm_linkedin = out->>'linkedin_url', dm_source = nullif(out->>'source_url',''),
      dm_status = 'found', dm_checked_at = now(),
      website = coalesce(website, nullif(out->>'website','')), industry = coalesce(nullif(out->>'industry',''), industry), size = coalesce(size, nullif(out->>'employees','')),
      score = least(100, score + case when dm_status = 'found' then 0 else 5 end),
      score_parts = coalesce(score_parts,'{}'::jsonb) || '{"decisor":5}', msgs = null, updated_at = now()
    where id = p_id;
  else
    update ag_prospects set dm_status = 'not_found', dm_checked_at = now(),
      website = coalesce(website, nullif(out->>'website','')), industry = coalesce(nullif(out->>'industry',''), industry), size = coalesce(size, nullif(out->>'employees',''))
    where id = p_id;
  end if;
  return out;
end $$;

-- Trabajo en segundo plano: decisores para los mejores y mensajes para los que no tienen
create or replace function jobersity.ag_worker()
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare r record; t0 timestamptz := clock_timestamp(); dm int := 0; dr int := 0; today_dm int;
begin
  if jb_claude_target() is null then return '{"skip":"sin clave"}'; end if;
  select count(*) into today_dm from jb_ai_log where kind = 'ag_dm' and at > now() - interval '24 hours';
  for r in select id from ag_prospects where dm_status = 'pending' and score >= 45 and status not in ('lost','dnc')
           order by score desc, newest_signal desc nulls last limit 4 loop
    exit when clock_timestamp() - t0 > interval '100 seconds' or today_dm + dm >= 80;
    begin perform ag_find_dm(r.id); dm := dm + 1;
    exception when others then update ag_prospects set dm_status = 'error', dm_checked_at = now() where id = r.id;
      insert into jb_ai_log(kind, ok, error) values ('ag_dm', false, left(sqlerrm, 300)); end;
  end loop;
  for r in select id from ag_prospects where msgs is null and score >= 40 and status in ('new','ready')
           and (dm_status <> 'pending' or score < 45)
           order by score desc limit 6 loop
    exit when clock_timestamp() - t0 > interval '150 seconds';
    begin perform ag_draft(r.id); dr := dr + 1;
    exception when others then insert into jb_ai_log(kind, ok, error) values ('ag_draft', false, left(sqlerrm, 300)); end;
  end loop;
  return jsonb_build_object('decisores', dm, 'mensajes', dr);
end $$;

-- ───────── Admin (Carlos y Lisa) ─────────
create or replace function jobersity.ag_admin_list()
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  return coalesce((select jsonb_agg(to_jsonb(p) - 'signals' || jsonb_build_object('signals', (select coalesce(jsonb_agg(s), '[]') from (select s from jsonb_array_elements(p.signals) s limit 8) z)) order by
     case when p.status in ('won','lost','dnc') then 1 else 0 end, p.score desc, p.newest_signal desc nulls last)
    from (select * from ag_prospects order by score desc limit 600) p), '[]'::jsonb);
end $$;

create or replace function jobersity.ag_admin_kpis()
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  return jsonb_build_object(
    'total', (select count(*) from ag_prospects),
    'fuertes', (select count(*) from ag_prospects where score >= 70),
    'contract', (select count(*) from ag_prospects where contract_recruiter_roles > 0),
    'decisores', (select count(*) from ag_prospects where dm_status = 'found'),
    'listos', (select count(*) from ag_prospects where status = 'ready'),
    'invitados', (select count(*) from ag_prospects where invited_at is not null),
    'conectados', (select count(*) from ag_prospects where connected_at is not null),
    'respuestas', (select count(*) from ag_prospects where replied_at is not null),
    'reuniones', (select count(*) from ag_prospects where meeting_at is not null),
    'clientes', (select count(*) from ag_prospects where status = 'won'),
    'ingresos', (select coalesce(sum(value_usd),0) from ag_prospects where status = 'won'),
    'invitados_7d', (select count(*) from ag_prospects where invited_at > now() - interval '7 days'),
    'invitados_hoy', (select count(*) from ag_prospects where invited_at > date_trunc('day', now())),
    'seguimientos_hoy', (select count(*) from ag_prospects where next_followup <= current_date and status not in ('won','lost','dnc')),
    'ultima_actualizacion', (select v from jb_settings where k = 'ag_last_refresh'));
end $$;

-- Avanza el estado y calcula el siguiente seguimiento
create or replace function jobersity.ag_admin_step(p_id bigint, p_status text, p_note text default null)
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare me text; p ag_prospects;
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  if p_status not in ('new','ready','invited','connected','msg2','msg3','msg4','msg5','replied','meeting','proposal','won','lost','dnc','nurture') then raise exception 'estado no válido'; end if;
  select lower(email) into me from auth.users where id = auth.uid();
  update ag_prospects set status = p_status, updated_at = now(), updated_by = me, last_touch_at = case when p_status in ('invited','msg2','msg3','msg4','msg5') then now() else last_touch_at end,
    invited_at = case when p_status = 'invited' then coalesce(invited_at, now()) else invited_at end,
    connected_at = case when p_status = 'connected' then coalesce(connected_at, now()) else connected_at end,
    replied_at = case when p_status = 'replied' then coalesce(replied_at, now()) else replied_at end,
    meeting_at = case when p_status = 'meeting' then coalesce(meeting_at, now()) else meeting_at end,
    next_followup = case p_status when 'invited' then current_date + 7 when 'connected' then current_date when 'msg2' then current_date + 4
      when 'msg3' then current_date + 5 when 'msg4' then current_date + 7 when 'msg5' then current_date + 60 when 'nurture' then current_date + 60
      when 'replied' then current_date + 1 when 'proposal' then current_date + 3 else null end
  where id = p_id returning * into p;
  insert into ag_log(prospect_id, by_email, kind, note) values (p_id, me, p_status, p_note);
  return to_jsonb(p);
end $$;

create or replace function jobersity.ag_admin_update(p_id bigint, p_patch jsonb)
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare me text; p ag_prospects;
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  select lower(email) into me from auth.users where id = auth.uid();
  update ag_prospects set
    notes = case when p_patch ? 'notes' then p_patch->>'notes' else notes end,
    next_followup = case when p_patch ? 'next_followup' then nullif(p_patch->>'next_followup','')::date else next_followup end,
    dm_name = case when p_patch ? 'dm_name' then nullif(p_patch->>'dm_name','') else dm_name end,
    dm_title = case when p_patch ? 'dm_title' then nullif(p_patch->>'dm_title','') else dm_title end,
    dm_linkedin = case when p_patch ? 'dm_linkedin' then nullif(p_patch->>'dm_linkedin','') else dm_linkedin end,
    dm_email = case when p_patch ? 'dm_email' then nullif(p_patch->>'dm_email','') else dm_email end,
    dm_email_verified = case when p_patch ? 'dm_email_verified' then (p_patch->>'dm_email_verified')::boolean else dm_email_verified end,
    dm_status = case when p_patch ? 'dm_name' and nullif(p_patch->>'dm_name','') is not null then 'found' else dm_status end,
    website = case when p_patch ? 'website' then nullif(p_patch->>'website','') else website end,
    track = case when p_patch ? 'track' then p_patch->>'track' else track end,
    value_usd = case when p_patch ? 'value_usd' then nullif(p_patch->>'value_usd','')::numeric else value_usd end,
    updated_at = now(), updated_by = me
  where id = p_id returning * into p;
  insert into ag_log(prospect_id, by_email, kind, note) values (p_id, me, 'edit', left(p_patch::text, 500));
  return to_jsonb(p);
end $$;

create or replace function jobersity.ag_admin_redraft(p_id bigint)
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  return ag_draft(p_id);
end $$;

create or replace function jobersity.ag_admin_find_dm(p_id bigint)
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare o jsonb;
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  o := ag_find_dm(p_id);
  return (select to_jsonb(p) from ag_prospects p where id = p_id);
end $$;

create or replace function jobersity.ag_admin_add(p_company text, p_url text, p_note text)
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare me text; k text; pid bigint;
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  if coalesce(trim(p_company),'') = '' then raise exception 'Falta la empresa'; end if;
  select lower(email) into me from auth.users where id = auth.uid();
  k := lower(regexp_replace(trim(p_company), '[^a-zA-Z0-9]+', '', 'g'));
  insert into ag_prospects(company, company_key, signals, top_signal, segment, score, score_parts, manual, notes, updated_by)
  values (trim(p_company), k, case when coalesce(p_url,'') <> '' then jsonb_build_array(jsonb_build_object('type','manual','title', coalesce(nullif(p_note,''),'Añadida a mano'),'url', p_url,'date', current_date)) else '[]' end,
    coalesce(nullif(p_note,''), 'Añadida a mano'), 'smb', 50, '{"manual":50}', true, p_note, me)
  on conflict (company_key) do update set notes = coalesce(ag_prospects.notes || E'\n', '') || coalesce(p_note,''), updated_at = now()
  returning id into pid;
  insert into ag_log(prospect_id, by_email, kind, note) values (pid, me, 'add', p_note);
  return (select to_jsonb(p) from ag_prospects p where id = pid);
end $$;

create or replace function jobersity.ag_admin_log(p_id bigint)
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  return coalesce((select jsonb_agg(to_jsonb(l) order by l.at desc) from ag_log l where prospect_id = p_id), '[]');
end $$;

create or replace function jobersity.ag_admin_refresh()
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  return ag_refresh();
end $$;

revoke all on function jobersity.ag_refresh(), jobersity.ag_draft(bigint), jobersity.ag_find_dm(bigint), jobersity.ag_worker() from public, anon, authenticated;
grant execute on function jobersity.ag_admin_list(), jobersity.ag_admin_kpis(), jobersity.ag_admin_step(bigint,text,text), jobersity.ag_admin_update(bigint,jsonb),
  jobersity.ag_admin_redraft(bigint), jobersity.ag_admin_find_dm(bigint), jobersity.ag_admin_add(text,text,text), jobersity.ag_admin_log(bigint), jobersity.ag_admin_refresh() to authenticated;
