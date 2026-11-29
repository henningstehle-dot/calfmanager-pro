begin;
create table if not exists public.platform_usage_348(user_id uuid not null references auth.users(id) on delete cascade, day date not null, last_seen timestamptz not null, device text not null, installed boolean not null, version text not null, primary key(user_id,day));
alter table public.platform_usage_348 enable row level security;
revoke all on public.platform_usage_348 from public,anon,authenticated;
create or replace function public.record_usage_348(p_device text,p_installed boolean,p_version text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_platform_admin() then return; end if;
 if p_device not in ('Smartphone','Tablet','Desktop') or p_installed is null or p_version !~ '^[0-9]+\.[0-9]+\.[0-9]+$' then return; end if;
 delete from public.platform_usage_348 where day < current_date-365;
 insert into public.platform_usage_348 values(auth.uid(),current_date,now(),p_device,p_installed,p_version) on conflict(user_id,day) do update set last_seen=excluded.last_seen,device=excluded.device,installed=excluded.installed,version=excluded.version;
end $$;
create or replace function public.admin_metrics_348() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.is_platform_admin() then raise exception 'Keine Administratorberechtigung'; end if;
 with u as (select * from auth.users where not exists(select 1 from public.platform_admins p where p.user_id=users.id)),
 f as (select * from public.farms where not (id::text in (select jsonb_array_elements_text(public.admin_dashboard_exclusions()->'placeholder_farm_ids')))),
 a as (select distinct on (x.user_id) x.* from public.platform_usage_348 x join u on u.id=x.user_id order by x.user_id,x.last_seen desc),
 c as (select calves.* from public.calves join f on f.id=calves.farm_id)
 select jsonb_build_object('users',(select count(*) from u),'farms',(select count(*) from f),'active_calves',(select count(*) from c where status='active'),'all_calves',(select count(*) from c),'active24',(select count(*) from a where last_seen>=now()-interval '24 hours'),'active7',(select count(*) from a where last_seen>=now()-interval '7 days'),'active30',(select count(*) from a where last_seen>=now()-interval '30 days'),'farms7',(select count(distinct m.farm_id) from public.farm_members m join a on a.user_id=m.user_id join f on f.id=m.farm_id where a.last_seen>=now()-interval '7 days'),'unconfirmed',(select count(*) from u where email_confirmed_at is null),'no_farm',(select count(*) from u where not exists(select 1 from public.farm_members m where m.user_id=u.id)),'empty_farms',(select count(*) from f where not exists(select 1 from c where c.farm_id=f.id)),'devices',(select coalesce(jsonb_object_agg(device,n),'{}') from (select device,count(*) n from a where last_seen>=now()-interval '30 days' group by device) d),'installed',(select count(*) from a where installed and last_seen>=now()-interval '30 days'),'old_versions',(select count(*) from a where version<>'3.4.8' and last_seen>=now()-interval '30 days'),'db_bytes',pg_database_size(current_database()),'history',(select coalesce(jsonb_agg(jsonb_build_object('day',d::date,'users',(select count(*) from u where created_at::date<=d::date),'farms',(select count(*) from f where created_at::date<=d::date),'activity',(select count(*) from public.platform_usage_348 x join u on u.id=x.user_id where x.day=d::date)) order by d),'[]') from generate_series(current_date-89,current_date,interval '1 day') d)) into result;
 return result;
end $$;
revoke all on function public.record_usage_348(text,boolean,text),public.admin_metrics_348() from public,anon;
grant execute on function public.record_usage_348(text,boolean,text),public.admin_metrics_348() to authenticated;
commit;
