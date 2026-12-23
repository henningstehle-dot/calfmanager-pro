-- 3.6.10 · rein informative Betriebsbetreuung
begin;
create table if not exists cm364.care_config(
 id int primary key check(id=1),inactive int not null check(inactive between 1 and 365),
 setup_days int not null check(setup_days between 0 and 365),
 warning int not null check(warning between 1 and 90),version uuid not null default gen_random_uuid());
insert into cm364.care_config values(1,30,3,7) on conflict do nothing;
create table if not exists cm364.last_visit(
 farm uuid primary key references public.farms(id) on delete cascade,seen timestamptz not null);
alter table cm364.care_config enable row level security;
alter table cm364.last_visit enable row level security;
revoke all on cm364.care_config,cm364.last_visit from public,anon,authenticated,service_role;

create or replace function public.cm_visit_3610(f uuid) returns void language plpgsql
security definer set search_path=pg_catalog,cm364 as $$
begin
 perform public.cm_check_3515();
 if auth.uid() is null or not exists(select from public.farm_members where user_id=auth.uid() and farm_id=f)
 then raise insufficient_privilege;end if;
 insert into last_visit values(f,now()) on conflict(farm) do update set seen=now()
 where last_visit.seen<now()-interval '10 minutes';
end$$;

create or replace function public.cm_care_3610(p jsonb) returns jsonb language plpgsql
security definer set search_path=pg_catalog,cm364 as $$
declare c care_config%rowtype;prev care_config%rowtype; rows_ jsonb;
begin
 if auth.uid() is null or public.is_platform_admin() is not true or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if p->>'op'='save' then
  select * into prev from care_config where id=1 for update;
  if prev.version is distinct from (p->>'version')::uuid then raise exception 'Stand geändert. Einstellungen neu laden.';end if;
  update care_config set inactive=(p->>'inactive')::int, setup_days=(p->>'setup_days')::int,
   warning=(p->>'warning')::int,version=gen_random_uuid() where id=1 returning * into c;
  insert into cm362.log(actor,action,reason,changes) values(auth.uid(),'Betreuungsfristen geändert','Hinweise im Dashboard',
   jsonb_build_object('Inaktivität in Tagen',prev.inactive||' → '||c.inactive,'Einrichtung in Tagen',prev.setup_days||' → '||c.setup_days,
    'Vorlauf in Tagen',prev.warning||' → '||c.warning));
 elsif p->>'op'='read' then select * into c from care_config where id=1;
 else raise insufficient_privilege;end if;
 select coalesce(jsonb_agg(to_jsonb(r) order by r.name),'[]') into rows_ from (
  select f.id,f.name,v.seen,
   coalesce(v.seen<=now()-c.inactive*interval '24 hours',false) as idle,
   case when f.created_at<=now()-c.setup_days*interval '24 hours' then array_remove(array[
    case when nullif(trim(f.name),'') is null then 'Betriebsname' end,
    case when nullif(trim(f.street_address),'') is null then 'Straße' end,
    case when coalesce(trim(f.postal_code),'')!~'^[0-9]{5}$' then 'PLZ' end,
    case when nullif(trim(f.city),'') is null then 'Ort' end,
    case when not exists(select from public.farm_members m where m.farm_id=f.id and m.role='owner') then 'Inhaber' end
   ],null) else array[]::text[] end as missing,
   case when t.started is null and t.trial_end>now() and t.trial_end<=now()+c.warning*interval '24 hours' then t.trial_end end as trial,
   case when e.until_at>now() and e.until_at<=now()+c.warning*interval '24 hours' then e.until_at end as expiry,
   case when e.until_at>now() then e.kind end as kind,
   case when e.until_at>now() then e.until_at end as granted
  from public.farms f left join last_visit v on v.farm=f.id left join contracts t on t.farm=f.id
  left join exceptions369 e on e.farm=f.id
 ) r;
 return jsonb_build_object('config',to_jsonb(c),'farms',rows_);
end$$;
revoke all on function public.cm_visit_3610(uuid),public.cm_care_3610(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.cm_visit_3610(uuid),public.cm_care_3610(jsonb) to authenticated;
commit;
