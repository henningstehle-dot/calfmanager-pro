-- 3.6.4 · Tarifentwürfe und Vertragssicht. Keine Änderung der Betriebszugänge.
begin;
do $$begin
 if to_regnamespace('cm361') is not null or to_regprocedure('public.cm_portal_363(jsonb)') is null then
  raise exception 'Stand 3.6.3 ohne Simulator erforderlich';end if;
end$$;
create schema if not exists cm364;
revoke all on schema cm364 from public,anon,authenticated;
create table if not exists cm364.tariff(
 singleton boolean primary key default true check(singleton),
 monthly integer check(monthly>0),annual integer check(annual>0),
 version uuid not null default gen_random_uuid(),changed timestamptz);
insert into cm364.tariff(singleton) values(true) on conflict do nothing;
create table if not exists cm364.contracts(
 farm uuid primary key references public.farms(id) on delete cascade,
 source text not null check(length(source) between 1 and 80),revision bigint not null check(revision>0),
 trial_start timestamptz,trial_end timestamptz,started timestamptz,cycle text check(cycle in ('month','year')),
 renewal timestamptz,cancelled timestamptz,ends timestamptz,
 payment text not null check(payment in ('none','processing','paid','failed','returned','overdue')),
 due timestamptz,problem timestamptz,checked timestamptz not null default now(),
 check((trial_start is null)=(trial_end is null) and trial_start<trial_end),
 check((started is null)=(cycle is null)),
 check(started is not null or (trial_start is not null and ends is null and payment='none' and renewal is null)),
 check(cancelled is null or ends is not null),check(ends>=started),
 check(payment<>'overdue' or (due is not null and due<checked)));
alter table cm364.tariff enable row level security;
alter table cm364.contracts enable row level security;
revoke all on all tables in schema cm364 from public,anon,authenticated;

-- Ausschließlich private Übergabe für späteren, verifizierten Anbieteradapter.
-- Vollständiger Stand je Betrieb, fortlaufende Revision, keine Buchungen oder Freischaltungen.
create or replace function cm364.snapshot(p jsonb) returns boolean language plpgsql
set search_path=pg_catalog,cm364 as $$
declare f uuid:=(p->>'farm')::uuid; prior contracts%rowtype; fault timestamptz;
begin
 perform 1 from public.farms where id=f for update;
 if not found then raise exception 'Betrieb fehlt';end if;
 select * into prior from contracts where farm=f for update;
 if found then
  if prior.source is distinct from p->>'source' then raise exception 'Quelle prüfen';end if;
  if prior.revision>=(p->>'revision')::bigint then return false;end if;
  if prior.started is not null and p->>'started' is null then raise exception 'Vertragsbeginn fehlt';end if;
 end if;
 if (p->>'started')::timestamptz>now() or (p->>'trial_start')::timestamptz>now() then raise exception 'Beginn liegt in der Zukunft';end if;
 fault:=prior.problem;
 if p->>'payment' in ('failed','returned','overdue') then fault:=coalesce(fault,now());
 elsif p->>'payment'='paid' and p->'settled'='true'::jsonb then fault:=null;end if;
 insert into contracts(farm,source,revision,trial_start,trial_end,started,cycle,renewal,cancelled,ends,payment,due,problem)
 values(f,p->>'source',(p->>'revision')::bigint,(p->>'trial_start')::timestamptz,(p->>'trial_end')::timestamptz,
 (p->>'started')::timestamptz,p->>'cycle',(p->>'renewal')::timestamptz,(p->>'cancelled')::timestamptz,
 (p->>'ends')::timestamptz,p->>'payment',(p->>'due')::timestamptz,fault)
 on conflict(farm) do update set revision=excluded.revision,trial_start=excluded.trial_start,trial_end=excluded.trial_end,
 started=excluded.started,cycle=excluded.cycle,renewal=excluded.renewal,cancelled=excluded.cancelled,ends=excluded.ends,
 payment=excluded.payment,due=excluded.due,problem=excluded.problem,checked=now();
 insert into cm362.log(farm,action,changes) values(f,'Vertragsstand übernommen',jsonb_build_object('Revision',p->>'revision','Vertragsende',p->>'ends'));
 return true;
end$$;
revoke all on function cm364.snapshot(jsonb) from public,anon,authenticated;
create or replace function public.cm_tariff_364(p jsonb) returns jsonb language plpgsql security definer
set search_path=pg_catalog,cm364 as $$
declare
 me uuid:=auth.uid();root boolean:=coalesce(public.is_platform_admin(),false);
 roles_ text[];finance boolean;svc boolean;old_ tariff%rowtype;current_ tariff%rowtype;
 reason_ text:=btrim(p->>'reason');summary_ jsonb;
begin
 if me is null or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 select rights into roles_ from cm362.team where uid=me for share;
 finance:=root or coalesce('finance'=any(roles_),false);
 svc:=root or coalesce('service'=any(roles_),false);
 if not (svc or finance) then raise insufficient_privilege;end if;
 if p->>'op'='save' then
  if not root then raise insufficient_privilege;end if;
  if length(coalesce(reason_,'')) not between 3 and 500 or not(p ? 'monthly' and p ? 'annual') then raise exception 'CM364_INPUT';end if;
  select * into old_ from tariff for update;
  if old_.version is distinct from (p->>'version')::uuid then raise exception 'CM364_CONFLICT';end if;
  update tariff set monthly=(p->>'monthly')::integer,annual=(p->>'annual')::integer,changed=now(),version=gen_random_uuid()
  returning * into current_;
  insert into cm362.log(actor,action,reason,changes) values(me,'Tarifentwurf geändert',reason_,
  jsonb_build_object('Monat vorher (Cent)',old_.monthly,'Jahr vorher (Cent)',old_.annual,'Monat neu (Cent)',current_.monthly,'Jahr neu (Cent)',current_.annual));
  return to_jsonb(current_)-'singleton';
 elsif p->>'op' is distinct from 'read' then raise insufficient_privilege;end if;
 select jsonb_object_agg(b.id,jsonb_build_object('state',
 case when c.ends<=now() then 'ended' when c.cancelled is not null then 'cancelled'
 when c.started is not null then 'active' when c.trial_end<=now() then 'expired'
 when c.trial_start is not null then 'trial' when b.created_at<=r.installed then 'existing' else 'none' end,
 'trialStart',c.trial_start,'trialEnd',c.trial_end,'start',c.started,'cycle',c.cycle,'renewal',c.renewal,'cancelled',c.cancelled,'end',c.ends,
 'checked',c.checked,'problem',case when finance then c.problem end,'payment',case when finance then c.payment end))
 into summary_ from public.farms b cross join cm363.rollout r left join contracts c on c.farm=b.id;
 return jsonb_build_object('finance',finance,'edit',root,'status',case when svc then coalesce(summary_,'{}') end,
 'draft',case when finance then (select to_jsonb(t)-'singleton' from tariff t) end);
exception when invalid_text_representation or check_violation or numeric_value_out_of_range then raise exception 'CM364_INPUT';
end$$;
revoke all on function public.cm_tariff_364(jsonb) from public,anon;
grant execute on function public.cm_tariff_364(jsonb) to authenticated;
commit;
