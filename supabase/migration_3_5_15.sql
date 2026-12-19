-- Erst nach Veröffentlichung der App 3.5.15. Erhält Not-Aus und den bestehenden Token-Hook.
begin;
do $$begin
 if not exists(select from pg_db_role_setting s,unnest(s.setconfig) cfg where s.setrole='authenticator'::regrole and cfg='pgrst.db_pre_request=public.cm_guard_3511') then
 raise exception 'Zuerst Not-Aus-Konfiguration prüfen';end if;
 if to_regprocedure('public.cm_base_guard_3515()') is null then
 alter function public.cm_guard_3511() rename to cm_base_guard_3515;
 end if;
end $$;
create table if not exists public.cm_windows_3515(
 id bigint generated always as identity primary key, actor uuid not null,
 created timestamptz not null default now(), starts timestamptz, ends timestamptz);
create table if not exists public.cm_visits_3515(
 sid uuid primary key, uid uuid not null references auth.users(id) on delete cascade,
 started timestamptz not null, device text not null);
alter table public.cm_windows_3515 enable row level security;
alter table public.cm_visits_3515 enable row level security;
revoke all on public.cm_windows_3515,public.cm_visits_3515 from public,anon,authenticated;
create or replace function public.cm_window_3515() returns jsonb language sql stable security definer set search_path='' as $$
 select case when ends>now() then jsonb_build_object('starts',starts,'ends',ends) end
 from public.cm_windows_3515 order by id desc limit 1
$$;
create or replace function public.cm_check_3515() returns void language plpgsql stable security definer set search_path='' as $$
declare w jsonb;
begin
 if public.is_platform_admin() is true then
  if coalesce(auth.jwt()->>'aal','')<>'aal2' and exists(select from auth.mfa_factors where user_id=auth.uid() and status='verified' and factor_type='totp') then
   raise sqlstate 'PT403' using message='CM_MFA_REQUIRED';
  end if;
 else
  w:=public.cm_window_3515();
  if (w->>'starts')::timestamptz<=now() then
    raise sqlstate 'PT503' using message='Wartung bis '||to_char((w->>'ends')::timestamptz at time zone 'Europe/Berlin','DD.MM.YYYY HH24:MI')||' Uhr (Berlin)';
  end if;
 end if;
end $$;
create or replace function public.cm_guard_3511() returns void language plpgsql security invoker set search_path='' as $$
begin
 perform public.cm_base_guard_3515();
 if current_user in ('authenticated','anon') then perform public.cm_check_3515(); end if;
end $$;
create or replace function public.cm_plan_3515(p_start timestamptz,p_end timestamptz) returns void language plpgsql security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if (p_start is null)<>(p_end is null) or p_end<=now() or p_end<=p_start or p_end>p_start+interval '24 hours' or not isfinite(p_start) or not isfinite(p_end) then raise exception 'Zeitraum prüfen (max. 24 Stunden)';end if;
 insert into public.cm_windows_3515(actor,starts,ends) values(auth.uid(),p_start,p_end);
end $$;
create or replace function public.cm_devices_3515() returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); sid0 uuid:=(auth.jwt()->>'session_id')::uuid;
begin
 perform public.cm_check_3515();
 if me is null then raise insufficient_privilege;end if;
 insert into public.cm_visits_3515(sid,uid,started,device)
 select id,user_id,created_at,case when user_agent ilike '%iphone%' then 'iPhone' when user_agent ilike '%ipad%' then 'iPad'
 when user_agent ilike '%android%' then 'Android' when user_agent ilike '%windows%' then 'Windows'
 when user_agent ilike '%macintosh%' then 'Mac / iPad' else 'Browser' end
 from auth.sessions where user_id=me and created_at>now()-interval '30 days' on conflict do nothing;
 delete from public.cm_visits_3515 where uid=me and started<now()-interval '30 days';
 return coalesce((select jsonb_agg(jsonb_build_object('device',v.device,'started',v.started,'here',v.sid=sid0,
 'open',exists(select from auth.sessions s where s.id=v.sid and s.user_id=me and (s.not_after is null or s.not_after>now()))) order by v.started desc)
 from public.cm_visits_3515 v where v.uid=me),'[]'::jsonb);
end $$;
create or replace function public.cm_audit_3515() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 return (select jsonb_agg(t order by t.at desc) from (
 select created as at,actor,case when ends is null then 'Wartung aufgehoben' else 'Wartung geplant' end as action from public.cm_windows_3515
 union all select changed_at,actor,case when locked then 'Not-Aus aktiviert' else 'Not-Aus aufgehoben' end from public.cm_lock_log_3511 order by 1 desc limit 15) t);
end $$;
revoke all on function public.cm_guard_3511(),public.cm_check_3515(),public.cm_window_3515(),public.cm_plan_3515(timestamptz,timestamptz),public.cm_devices_3515(),public.cm_audit_3515() from public,anon,authenticated;
grant execute on function public.cm_guard_3511(),public.cm_check_3515(),public.cm_window_3515() to authenticated,anon,service_role;
grant execute on function public.cm_plan_3515(timestamptz,timestamptz),public.cm_devices_3515(),public.cm_audit_3515() to authenticated;
notify pgrst,'reload schema';
notify pgrst,'reload config';
commit;
