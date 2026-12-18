-- Varios administradores + acceso por código de un solo uso (OTP de Supabase Auth, sin contraseña)
create table if not exists jobersity.jb_admins (
  email text primary key,
  uid uuid,
  name text,
  role text not null default 'admin',
  added_at timestamptz not null default now(),
  last_seen timestamptz
);
alter table jobersity.jb_admins enable row level security;

-- Los administradores reales NO se escriben en este archivo: el repositorio es publico y un correo personal no debe quedar aqui.
-- El alta se hace desde el repositorio privado claude-ops (data/jobersity/ag_admins.sql), con esta forma:
--   insert into jobersity.jb_admins(email, uid, name)
--   values ('<correo>', (select id from auth.users where lower(email) = '<correo>'), '<nombre>')
--   on conflict (email) do update set uid = coalesce(excluded.uid, jb_admins.uid), name = excluded.name;

create or replace function jobersity.jb_is_admin()
 returns boolean language sql stable security definer set search_path to 'jobersity' as $$
  select auth.uid() is not null and (
    auth.uid()::text = (select v from jb_settings where k='admin_uid')
    or exists (select 1 from jb_admins a where a.uid = auth.uid())
    or exists (select 1 from jb_admins a join auth.users u on lower(u.email) = a.email where u.id = auth.uid())
  )
$$;

create or replace function jobersity.jb_admin_me()
 returns jsonb language plpgsql security definer set search_path to 'jobersity' as $$
declare e text;
begin
  if not jb_is_admin() then raise exception 'no'; end if;
  select lower(email) into e from auth.users where id = auth.uid();
  update jb_admins set last_seen = now(), uid = coalesce(uid, auth.uid()) where email = e;
  return (select jsonb_build_object('email', a.email, 'name', a.name, 'role', a.role) from jb_admins a where a.email = e);
end $$;
grant execute on function jobersity.jb_admin_me() to authenticated;
