-- CalfManager Pro 3.5.11. Run in Supabase SQL Editor as postgres.
begin;
do $$
begin
 if exists(select from pg_db_role_setting s, unnest(s.setconfig) cfg
   where s.setrole='authenticator'::regrole and split_part(cfg,'=',1)='pgrst.db_pre_request'
   and split_part(cfg,'=',2) not in ('','public.cm_guard_3511')) then
   raise exception 'Bestehende API-Prüfung gefunden. Bitte zuerst mit cm_guard_3511 zusammenführen.';
 end if;
 if not exists(select from public.platform_admins) then raise exception 'Plattform-Admin fehlt'; end if;
end $$;
create table if not exists public.cm_lock_3511 (
 singleton boolean primary key default true check(singleton),
 locked boolean not null default false
);
insert into public.cm_lock_3511 default values on conflict do nothing;
create table if not exists public.cm_lock_log_3511 (
 changed_at timestamptz not null default clock_timestamp(), actor uuid not null, locked boolean not null
);
alter table public.cm_lock_3511 enable row level security;
alter table public.cm_lock_log_3511 enable row level security;
revoke all on public.cm_lock_3511, public.cm_lock_log_3511 from public, anon, authenticated;

create or replace function public.cm_allowed_3511() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from public.cm_lock_3511 where not locked)
 or exists(select from public.platform_admins where user_id=auth.uid())
$$;
create or replace function public.cm_guard_3511() returns void
language plpgsql security invoker set search_path='' as $$
begin
 if current_user in ('authenticated','anon') and not public.cm_allowed_3511() then
   raise sqlstate 'PT423' using message='Zugang vorübergehend gesperrt.';
 end if;
 perform set_config('cm.guard_active','yes',true);
end $$;
create or replace function public.cm_status_3511() returns boolean
language plpgsql stable security definer set search_path='' as $$
begin
 if current_setting('cm.guard_active',true) is distinct from 'yes' then raise exception 'API-Prüfung fehlt'; end if;
 return (select locked from public.cm_lock_3511);
end $$;
create or replace function public.cm_switch_3511(p_locked boolean) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from public.platform_admins where user_id=auth.uid()) then
   raise insufficient_privilege;
 end if;
 if p_locked and current_setting('cm.guard_active',true) is distinct from 'yes' then raise exception 'API-Prüfung fehlt'; end if;
 update public.cm_lock_3511 set locked=p_locked where locked<>p_locked;
 if found then
   insert into public.cm_lock_log_3511(actor,locked) values(auth.uid(),p_locked);
 end if;
 return (select locked from public.cm_lock_3511);
end $$;
create or replace function public.cm_token_3511(event jsonb) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select from public.cm_lock_3511 where not locked)
 and not exists(select from public.platform_admins where user_id=(event->>'user_id')::uuid) then
   return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Zugang vorübergehend gesperrt.'));
 end if;
 return event;
end $$;
revoke all on function public.cm_allowed_3511(),public.cm_guard_3511(),public.cm_status_3511(),public.cm_switch_3511(boolean),public.cm_token_3511(jsonb) from public,anon,authenticated;
grant execute on function public.cm_allowed_3511(),public.cm_guard_3511() to anon,authenticated,service_role;
grant execute on function public.cm_status_3511(),public.cm_switch_3511(boolean) to authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.cm_token_3511(jsonb) to supabase_auth_admin;
-- Extra protection for existing RLS tables (including Realtime).
do $$
declare t text;
begin
 for t in select tablename from pg_tables where schemaname='public' and rowsecurity
 and (tablename ~ '^(calf_|farm_|platform_|usage_receipts_|treatment_archive_)' or tablename in ('farms','calves','user_public_ids'))
 loop
   execute format('drop policy if exists cm_gate_3511 on public.%I',t);
   execute format('create policy cm_gate_3511 on public.%I as restrictive for all to authenticated,anon using ((select public.cm_allowed_3511())) with check ((select public.cm_allowed_3511()))',t);
 end loop;
end $$;
alter role authenticator set pgrst.db_pre_request = 'public.cm_guard_3511';
notify pgrst,'reload config';
notify pgrst,'reload schema';
commit;
