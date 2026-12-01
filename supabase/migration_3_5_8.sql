begin;
create table if not exists public.farm_regions_358(region_key text primary key,lat double precision not null check(lat between 47 and 56),lon double precision not null check(lon between 5 and 16));
alter table public.farm_regions_358 enable row level security;
revoke all on public.farm_regions_358 from public,anon,authenticated;
grant select,insert,update on public.farm_regions_358 to authenticated;
drop policy if exists admin_regions_358 on public.farm_regions_358;
create policy admin_regions_358 on public.farm_regions_358 for all to authenticated using(public.is_platform_admin()) with check(public.is_platform_admin());
create table if not exists public.usage_receipts_358(user_id uuid primary key references auth.users(id) on delete cascade,last_received timestamptz not null,day date not null,bookings bigint not null);
alter table public.usage_receipts_358 enable row level security;
revoke all on public.usage_receipts_358 from public,anon,authenticated;
create or replace function public.record_usage_358(p_device text,p_installed boolean,p_version text,p_start timestamptz,p_end timestamptz) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Keine Sitzung'; end if;
 if public.is_platform_admin() then return; end if;
 if p_start is null or p_end is null or p_end<=p_start or p_end-p_start>interval '25 seconds' or p_start<now()-interval '60 seconds' or p_end>now()+interval '5 seconds' then raise exception 'Ungültiges Zeitintervall'; end if;
 if p_device not in ('Smartphone','Tablet','Desktop') or p_installed is null or p_version is null then raise exception 'Ungültige Nutzungsdaten'; end if;
 insert into public.platform_usage_348(user_id,day,last_seen,device,installed,version) values(auth.uid(),(now() at time zone 'Europe/Berlin')::date,now(),p_device,p_installed,p_version) on conflict(user_id,day) do update set last_seen=excluded.last_seen,device=excluded.device,installed=excluded.installed,version=excluded.version;
 insert into public.platform_usage_daily_353 select auth.uid(),(s at time zone 'UTC')::date,range_agg(int4range(extract(epoch from (s at time zone 'UTC')::time)::int,extract(epoch from (s at time zone 'UTC')::time)::int+1,'[)')) from generate_series(date_trunc('second',p_start),date_trunc('second',p_end)-interval '1 second',interval '1 second') s group by 1,2 on conflict(user_id,day) do update set spans=platform_usage_daily_353.spans+excluded.spans;
 insert into public.usage_receipts_358(user_id,last_received,day,bookings) values(auth.uid(),now(),(now() at time zone 'UTC')::date,1) on conflict(user_id) do update set last_received=excluded.last_received,bookings=case when usage_receipts_358.day=excluded.day then usage_receipts_358.bookings+1 else 1 end,day=excluded.day;
end $$;
create or replace function public.record_usage_353(p_device text,p_installed boolean,p_version text,p_start timestamptz,p_end timestamptz) returns void language sql security definer set search_path='' as $$ select public.record_usage_358(p_device,p_installed,p_version,p_start,p_end) $$;
create or replace function public.admin_metrics_358() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_platform_admin() then raise exception 'Keine Administratorberechtigung'; end if;
 return public.admin_metrics_357() || jsonb_build_object('usage_received',(select max(last_received) from public.usage_receipts_358),'usage_recent',(select count(*) from public.usage_receipts_358 where last_received>=now()-interval '5 minutes'),'usage_bookings',(select coalesce(sum(bookings),0) from public.usage_receipts_358 where day=(now() at time zone 'UTC')::date),'usage_today',(select coalesce(sum(upper(x)-lower(x)),0)/60.0 from public.platform_usage_daily_353 d cross join lateral unnest(d.spans) x where d.day=(now() at time zone 'UTC')::date and not exists(select 1 from public.platform_admins p where p.user_id=d.user_id)),'usage_updated',now(),'old_versions',(select count(*) from (select distinct on(user_id) user_id,version,last_seen from public.platform_usage_348 order by user_id,last_seen desc) a where a.version<>'3.5.8' and a.last_seen>=now()-interval '30 days' and not exists(select 1 from public.platform_admins p where p.user_id=a.user_id)));
end $$;
revoke all on function public.record_usage_358(text,boolean,text,timestamptz,timestamptz),public.admin_metrics_358() from public,anon;
grant execute on function public.record_usage_358(text,boolean,text,timestamptz,timestamptz),public.admin_metrics_358() to authenticated;
commit;
