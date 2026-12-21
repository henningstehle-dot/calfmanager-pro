-- 3.6.3 · freiwillige Rechnungsangaben, keine Aktivierung oder Abrechnung
begin;
do $$begin
 if to_regnamespace('cm361') is not null then raise exception 'Testprojekt erkannt. Nur für Version 3.6.2.';end if;
 if to_regprocedure('public.cm_admin_362(jsonb)') is null then raise exception 'Zuerst Version 3.6.2 einrichten';end if;
end$$;
create schema if not exists cm363;
revoke all on schema cm363 from public,anon,authenticated;
create table if not exists cm363.profile(
 farm uuid primary key references public.farms(id) on delete cascade,
 recipient text not null check(length(recipient) between 1 and 150),
 street text not null check(length(street) between 1 and 160),
 postal text not null check(postal ~ '^[0-9]{5}$'),
 city text not null check(length(city) between 1 and 100),
 email text not null check(length(email)<=254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
 preference text not null check(preference in ('none','month','year')),
 updated timestamptz not null default now(),version uuid not null default gen_random_uuid());
create table if not exists cm363.rollout(
 singleton boolean primary key default true check(singleton),
 installed timestamptz not null default now(),trial_days integer not null default 30 check(trial_days=30));
insert into cm363.rollout default values on conflict do nothing;
alter table cm363.profile enable row level security;
alter table cm363.rollout enable row level security;
revoke all on all tables in schema cm363 from public,anon,authenticated;
create or replace function public.cm_portal_363(p jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog,cm363 as $$
declare
 me uuid:=auth.uid(); f uuid:=(p->>'farm')::uuid; op text:=p->>'op';
 row_ profile%rowtype; expected uuid:=(p->>'version')::uuid;
 installed_ timestamptz; days_ int;created_ timestamptz;
begin
 if me is null then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 select installed,trial_days into installed_,days_ from rollout;
 if op='overview' then
  if coalesce(auth.jwt()->>'aal','')<>'aal2' or (public.is_platform_admin() is not true and not exists(select from cm362.team where uid=me and 'service'=any(rights))) then raise insufficient_privilege;end if;
  return coalesce((select jsonb_object_agg(b.id,jsonb_build_object('existing',b.created_at<=installed_,'complete',a.farm is not null,'updated',a.updated,'days',days_)) from public.farms b left join profile a on a.farm=b.id),'{}'::jsonb);
 end if;
 if op is null or op not in ('read','save','clear') or f is null then raise insufficient_privilege;end if;
 perform 1 from public.farm_members where farm_id=f and user_id=me and role='owner' for share;
 if not found then raise insufficient_privilege;end if;
 select created_at into created_ from public.farms where id=f;
 select * into row_ from profile where farm=f for update;
 if op in ('save','clear') then
  if expected is distinct from row_.version then raise exception 'CM363_CONFLICT';end if;
  if op='clear' then
   if expected is null then raise exception 'CM363_CONFLICT';end if;
   delete from profile where farm=f;
   row_:=null;
  else
   if coalesce(p->>'confirmed','')<>'yes' then raise exception 'CM363_CONFIRM';end if;
   if concat_ws('',p->>'recipient',p->>'street',p->>'city',p->>'email') ~ '[[:cntrl:]]' then raise exception 'CM363_INVALID';end if;
   insert into profile(farm,recipient,street,postal,city,email,preference)
    values(f,btrim(p->>'recipient'),btrim(p->>'street'),btrim(p->>'postal'),btrim(p->>'city'),btrim(p->>'email'),p->>'preference')
    on conflict(farm) do update set recipient=excluded.recipient,street=excluded.street,postal=excluded.postal,city=excluded.city,email=excluded.email,preference=excluded.preference,updated=now(),version=gen_random_uuid()
    where profile.version=expected returning * into row_;
   if not found then raise exception 'CM363_CONFLICT';end if;
  end if;
  insert into cm362.log(actor,farm,action) values(me,f,case when op='clear' then 'Rechnungsangaben entfernt' else 'Rechnungsangaben gespeichert' end);
 end if;
 return jsonb_build_object('profile',case when row_.farm is not null then to_jsonb(row_)-'farm' end,'existing',created_<=installed_,'days',days_);
exception when check_violation or not_null_violation then raise exception 'CM363_INVALID';
end$$;
revoke all on function public.cm_portal_363(jsonb) from public,anon;
grant execute on function public.cm_portal_363(jsonb) to authenticated;
commit;
