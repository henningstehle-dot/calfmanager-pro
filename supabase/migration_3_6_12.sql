-- 3.6.12 · Nur neue Betriebe. Keine Änderung der Schreibrechte.
begin;
do $$begin
 if to_regprocedure('cm366.care_text_3611()') is null then raise exception '3.6.11 fehlt'; end if;
end$$;
create table if not exists cm364.enrollment3612(
 farm uuid primary key references public.farms(id) on delete cascade,started timestamptz);
alter table cm364.enrollment3612 enable row level security;
revoke all on cm364.enrollment3612 from public,anon,authenticated,service_role;
create or replace function cm364.setup3612() returns trigger language plpgsql security definer
set search_path=pg_catalog,cm364 as $$
declare f uuid; ts timestamptz;
begin
 if tg_table_name='farms' then
  f:=new.id;
  if tg_op='INSERT' then insert into enrollment3612(farm) values(f) on conflict do nothing; end if;
 else f:=new.farm_id; end if;
 perform 1 from enrollment3612 where farm=f and started is null for update;
 if not found then return new; end if;
 if exists(select 1 from public.farms b join public.farm_members m on m.farm_id=b.id
 where b.id=f and m.role='owner' and m.user_id is not null and length(btrim(b.name)) between 1 and 150
 and length(btrim(b.street_address)) between 1 and 160 and b.postal_code ~ '^[0-9]{5}$'
 and length(btrim(b.city)) between 1 and 100) then
 ts:=clock_timestamp();
 insert into contracts(farm,source,revision,trial_start,trial_end,payment)
 values(f,'trial3612',1,ts,ts+interval '720 hours','none') on conflict(farm) do nothing;
 if found then
 update enrollment3612 set started=ts where farm=f;
 insert into cm362.log(farm,action,changes) values(f,'Testphase gestartet',jsonb_build_object('Beginn',ts,'Ende',ts+interval '720 hours'));
 end if;
 end if;
 return new;
end$$;
revoke all on function cm364.setup3612() from public,anon,authenticated;
drop trigger if exists cm_setup3612 on public.farms;
create trigger cm_setup3612 after insert or update of name,street_address,postal_code,city on public.farms for each row execute function cm364.setup3612();
drop trigger if exists cm_owner3612 on public.farm_members;
create trigger cm_owner3612 after insert or update of role,farm_id,user_id on public.farm_members for each row execute function cm364.setup3612();

create or replace function cm364.access3612(f uuid) returns jsonb language sql stable security definer
set search_path=pg_catalog,cm364 as $$
 with a as (select c.*,n.farm is not null enrolled,
 case when c.started is null and c.trial_end is not null and e.kind='trial' and e.until_at>now()
 then greatest(c.trial_end,e.until_at) else c.trial_end end deadline,
 case when e.kind='access' and e.until_at>now() then e.until_at end extra
 from public.farms b left join enrollment3612 n on n.farm=b.id left join contracts c on c.farm=b.id
 left join exceptions369 e on e.farm=b.id where b.id=f)
 select jsonb_build_object('state',case when started is not null then 'contract' when deadline<=now() then 'expired'
 when deadline is not null then 'trial' when enrolled then 'pending' else 'existing' end,
 'until',deadline,'days',case when deadline is not null and started is null then ceil(greatest(0,extract(epoch from deadline-now()))/86400) end,
 'extra',extra,'previewReadOnly',case when extra is not null then false
 when started is not null then coalesce(ends<=now(),false) or coalesce(problem+interval '336 hours'<=now(),false)
 else coalesce(deadline<=now(),false) end) from a
$$;
revoke all on function cm364.access3612(uuid) from public,anon,authenticated;
create or replace function public.cm_trial_3612(f uuid) returns jsonb language plpgsql security definer
set search_path=pg_catalog,cm364 as $$
begin
 perform public.cm_check_3515();
 if auth.uid() is null or not exists(select 1 from public.farm_members where farm_id=f and user_id=auth.uid()) then raise insufficient_privilege; end if;
 return cm364.access3612(f)-'previewReadOnly';
end$$;
revoke all on function public.cm_trial_3612(uuid) from public,anon;
grant execute on function public.cm_trial_3612(uuid) to authenticated;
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
 when c.started is not null then 'active' when a.x->>'state'='expired' then 'expired'
 when c.trial_start is not null then 'trial' when a.x->>'state'='existing' then 'existing' else 'none' end,
 'trialStart',c.trial_start,'trialEnd',a.x->'until','access3612',a.x,'start',c.started,'cycle',c.cycle,'renewal',c.renewal,'cancelled',c.cancelled,'end',c.ends,
 'checked',c.checked,'problem',case when finance then c.problem end,'payment',case when finance then c.payment end))
 into summary_ from public.farms b cross join cm363.rollout r left join contracts c on c.farm=b.id cross join lateral (select cm364.access3612(b.id) x offset 0) a;
 return jsonb_build_object('finance',finance,'edit',root,'status',case when svc then coalesce(summary_,'{}') end,
 'draft',case when finance then (select to_jsonb(t)-'singleton' from tariff t) end);
exception when invalid_text_representation or check_violation or numeric_value_out_of_range then raise exception 'CM364_INPUT';
end$$;
revoke all on function public.cm_tariff_364(jsonb) from public,anon;
grant execute on function public.cm_tariff_364(jsonb) to authenticated;
commit;
select to_regprocedure('public.cm_trial_3612(uuid)') is not null as testphase,exists(select from pg_trigger where tgname='cm_owner3612' and tgenabled='O') as inhaber_trigger;
