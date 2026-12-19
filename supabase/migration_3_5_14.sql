-- 1. Dashboard und Versandprotokoll. Kein Mailversand vor Schritt 2.
begin;
create table if not exists public.cm_inbox_3514(
 uid uuid primary key references auth.users(id) on delete cascade,
 started timestamptz not null default now(), attempts int not null default 0,
 request_id bigint, requested timestamptz, accepted timestamptz, failed boolean not null default false
);
create table if not exists public.cm_mail_state_3514(
 singleton boolean primary key default true check(singleton), since_at timestamptz,
 heartbeat timestamptz, configured boolean not null default false
);
insert into public.cm_mail_state_3514 default values on conflict do nothing;
alter table public.cm_inbox_3514 enable row level security;
alter table public.cm_mail_state_3514 enable row level security;
revoke all on public.cm_inbox_3514,public.cm_mail_state_3514 from public,anon,authenticated;
create table if not exists public.cm_sync_3514(
 uid uuid primary key references auth.users(id) on delete cascade, received timestamptz not null default now()
);
alter table public.cm_sync_3514 enable row level security;
revoke all on public.cm_sync_3514 from public,anon,authenticated;
create or replace function public.cm_synced_3514() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise insufficient_privilege; end if;
 insert into public.cm_sync_3514(uid) values(auth.uid()) on conflict(uid) do update set received=now();
end $$;
revoke all on function public.cm_synced_3514() from public,anon,authenticated;
grant execute on function public.cm_synced_3514() to authenticated;
create or replace function public.admin_monitor_3514() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true then raise insufficient_privilege; end if;
 return jsonb_build_object(
 'synced',(select jsonb_object_agg(uid,received) from public.cm_sync_3514),
 'devices',(select coalesce(jsonb_object_agg(d.user_id,jsonb_build_object('version',left(d.version,24),'device',d.device,'installed',d.installed,'seen',d.last_seen)),'{}'::jsonb)
 from (select distinct on (u.user_id) u.* from public.platform_usage_348 u
 join auth.users a on a.id=u.user_id
 where not exists(select from public.platform_admins p where p.user_id=u.user_id)
 order by u.user_id,u.last_seen desc nulls last) d),
 'activity',(select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) from (
 select d.user_id, sum(upper(x)-lower(x)) seconds, max(d.day) latest
 from public.platform_usage_daily_353 d join auth.users a on a.id=d.user_id
 cross join lateral unnest(d.spans) x
 where d.day between (now() at time zone 'UTC')::date-29 and (now() at time zone 'UTC')::date
 and not exists(select from public.platform_admins p where p.user_id=d.user_id)
 group by d.user_id) t),
 'today',(now() at time zone 'UTC')::date,
 'mail',(select to_jsonb(s) from public.cm_mail_state_3514 s),
 'pending',(select count(*) from public.cm_inbox_3514 where accepted is null and not failed),
 'failed',(select count(*) from public.cm_inbox_3514 where failed),
 'lastMail',(select max(accepted) from public.cm_inbox_3514));
end $$;
revoke all on function public.admin_monitor_3514() from public,anon,authenticated;
grant execute on function public.admin_monitor_3514() to authenticated;
notify pgrst,'reload schema';
commit;
