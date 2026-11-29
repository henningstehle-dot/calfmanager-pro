begin;
-- 3.5.4 can be installed directly over 3.5.2 or 3.5.3.
create table if not exists public.platform_usage_seconds_352(user_id uuid not null references auth.users(id) on delete cascade, second_at timestamptz not null, primary key(user_id,second_at));
alter table public.platform_usage_seconds_352 enable row level security;
revoke all on public.platform_usage_seconds_352 from public,anon,authenticated;
alter table public.farm_milk_curves add column if not exists feedings_per_day integer not null default 2 check(feedings_per_day in (2,3));

-- One multirange per user/day, union is atomic and deduplicates overlapping devices.
create table if not exists public.platform_usage_daily_353(user_id uuid not null references auth.users(id) on delete cascade, day date not null, spans int4multirange not null, primary key(user_id,day));
alter table public.platform_usage_daily_353 enable row level security;
revoke all on public.platform_usage_daily_353 from public,anon,authenticated;
insert into public.platform_usage_daily_353
select user_id,(second_at at time zone 'UTC')::date,range_agg(int4range(extract(epoch from (second_at at time zone 'UTC')::time)::int,extract(epoch from (second_at at time zone 'UTC')::time)::int+1,'[)')) from public.platform_usage_seconds_352 group by 1,2
on conflict(user_id,day) do update set spans=platform_usage_daily_353.spans+excluded.spans;
create or replace function public.record_usage_353(p_device text,p_installed boolean,p_version text,p_start timestamptz,p_end timestamptz) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Keine Sitzung'; end if;
 if public.is_platform_admin() then return; end if;
 if p_start is null or p_end is null or p_end<=p_start or p_end-p_start>interval '20 seconds' or p_start<now()-interval '60 seconds' or p_end>now()+interval '5 seconds' then raise exception 'Ungültiges Zeitintervall'; end if;
 perform public.record_usage_351(p_device,p_installed,p_version);
 insert into public.platform_usage_daily_353 select auth.uid(),(s at time zone 'UTC')::date,range_agg(int4range(extract(epoch from (s at time zone 'UTC')::time)::int,extract(epoch from (s at time zone 'UTC')::time)::int+1,'[)')) from generate_series(date_trunc('second',p_start),date_trunc('second',p_end)-interval '1 second',interval '1 second') s group by 1,2 on conflict(user_id,day) do update set spans=platform_usage_daily_353.spans+excluded.spans;
end $$;
-- Old clients also write compact records.
create or replace function public.record_usage_352(p_device text,p_installed boolean,p_version text,p_start timestamptz,p_end timestamptz) returns void language sql security definer set search_path='' as $$ select public.record_usage_353(p_device,p_installed,p_version,p_start,p_end) $$;
create table if not exists public.treatment_archive_353(id uuid not null, kind text not null, farm_id uuid not null, ear_tag text not null, event_date date not null, record jsonb not null, primary key(kind,id));
alter table public.treatment_archive_353 enable row level security;
revoke all on public.treatment_archive_353 from public,anon,authenticated;
grant select on public.treatment_archive_353 to authenticated;
drop policy if exists treatment_archive_read_353 on public.treatment_archive_353;
create policy treatment_archive_read_353 on public.treatment_archive_353 for select to authenticated using(public.is_farm_member(farm_id));
create table if not exists public.cleanup_log_353(run_at timestamptz not null default now(), calves_deleted integer not null);
alter table public.cleanup_log_353 enable row level security;
revoke all on public.cleanup_log_353 from public,anon,authenticated;
-- Unknown historical departure dates are conservatively dated at migration, not guessed.
update public.calves set archived_at=now() where status in ('left','archived') and archived_at is null;
create or replace function public.archive_stamp_353() returns trigger language plpgsql set search_path='' as $$ begin if new.status in ('left','archived') then new.archived_at:=coalesce(new.archived_at,now()); elsif new.status='active' then new.archived_at:=null; end if; return new; end $$;
drop trigger if exists archive_stamp_353 on public.calves;
create trigger archive_stamp_353 before insert or update of status on public.calves for each row execute function public.archive_stamp_353();
-- Deliberately fail closed until medical retention and deletion are validated.
create or replace function public.cleanup_353() returns void language plpgsql security definer set search_path='' as $$ begin raise exception 'Automatische Löschung in 3.5.4 deaktiviert'; end $$;
revoke all on function public.cleanup_353() from public,anon,authenticated;
create or replace function public.cleanup_preview_354() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_platform_admin() then raise exception 'Keine Administratorberechtigung'; end if;
 return jsonb_build_object('calves',(select count(*) from public.calves where status in ('left','archived') and archived_at<=now()-interval '180 days'),'history',(select count(*) from public.calf_events e join public.calves c on c.id=e.calf_id and c.farm_id=e.farm_id where c.status in ('left','archived') and c.archived_at<=now()-interval '180 days'),'usage',(select count(*) from public.platform_usage_daily_353 where day<(now() at time zone 'UTC')::date-364));
end $$;
revoke all on function public.cleanup_preview_354() from public,anon;
grant execute on function public.cleanup_preview_354() to authenticated;
create or replace function public.admin_metrics_353() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare base jsonb;
begin
 if not public.is_platform_admin() then raise exception 'Keine Administratorberechtigung'; end if;
 base:=public.admin_metrics_351();
 return base || jsonb_build_object('ranking',coalesce((select jsonb_agg(r || jsonb_build_object('minutes7',t.m7,'minutes30',t.m30,'minutes90',t.m90,'minutes',t.total)) from jsonb_array_elements(base->'ranking') r cross join lateral (select coalesce(sum(upper(x)-lower(x)) filter(where day>=(now() at time zone 'UTC')::date-6),0)/60.0 m7,coalesce(sum(upper(x)-lower(x)) filter(where day>=(now() at time zone 'UTC')::date-29),0)/60.0 m30,coalesce(sum(upper(x)-lower(x)) filter(where day>=(now() at time zone 'UTC')::date-89),0)/60.0 m90,coalesce(sum(upper(x)-lower(x)),0)/60.0 total from public.platform_usage_daily_353 d cross join lateral unnest(d.spans) x where d.user_id=(r->>'id')::uuid and day>=(now() at time zone 'UTC')::date-364) t),'[]'::jsonb),'history_count',(select count(*) from public.calf_events),'treatment_count',(select count(*) from public.treatment_archive_353),'last_cleanup',(select max(run_at) from public.cleanup_log_353),'cleaned30',(select coalesce(sum(calves_deleted),0) from public.cleanup_log_353 where run_at>=now()-interval '30 days'),'old_versions',(select count(*) from (select distinct on(user_id) user_id,version,last_seen from public.platform_usage_348 order by user_id,last_seen desc) a where a.version<>'3.5.4' and a.last_seen>=now()-interval '30 days' and not exists(select 1 from public.platform_admins p where p.user_id=a.user_id)));
end $$;
revoke all on function public.record_usage_353(text,boolean,text,timestamptz,timestamptz),public.admin_metrics_353() from public,anon;
grant execute on function public.record_usage_353(text,boolean,text,timestamptz,timestamptz),public.admin_metrics_353() to authenticated;
-- No retention deletes on normal activity writes.
create or replace function public.record_usage_351(p_device text,p_installed boolean,p_version text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Keine Sitzung'; end if;
 if public.is_platform_admin() then return; end if;
 if p_device is null or p_device not in ('Smartphone','Tablet','Desktop') or p_installed is null or p_version is null or p_version !~ '^[0-9]+[.][0-9]+[.][0-9]+$' then raise exception 'Ungültige Nutzungsdaten'; end if;
 insert into public.platform_usage_348(user_id,day,last_seen,device,installed,version) values(auth.uid(),(now() at time zone 'Europe/Berlin')::date,now(),p_device,p_installed,p_version) on conflict(user_id,day) do update set last_seen=excluded.last_seen,device=excluded.device,installed=excluded.installed,version=excluded.version;
end $$;
commit;
-- Schedule separately only after backup and validation: select cron.schedule('calfmanager-cleanup-353','0 3 * * *','select public.cleanup_353()');
