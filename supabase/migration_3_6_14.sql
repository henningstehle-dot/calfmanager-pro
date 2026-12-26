-- Private Anforderung vollständiger Finanzstände. Kein externer Zugriff.
begin;
do $$begin
 if to_regprocedure('public.cm_contract_3613(uuid)') is null then raise exception '3.6.13 fehlt';end if;
end$$;
create table if not exists cm365.jobs14(
 source text not null references cm365.sources, event_key text not null check(length(btrim(event_key)) between 1 and 160),
 revision bigint not null check(revision>0), primary key(source,event_key),unique(source,revision),
 attempts int not null default 0, available timestamptz not null default now(), token uuid,
 error_code text, finished timestamptz);
alter table cm365.jobs14 enable row level security;
revoke all on cm365.jobs14 from public,anon,authenticated,service_role;
create index if not exists jobs14_pending on cm365.jobs14(source,revision desc) where finished is null;
create or replace function cm365.request14(src text, ev text, rev bigint) returns boolean language plpgsql
set search_path=pg_catalog,cm365 as $$
declare last_rev bigint;
begin
 select revision into strict last_rev from sources where source=src for update;
 if rev<=last_rev then return false;end if;
 insert into jobs14(source,event_key,revision) values(src,btrim(ev),rev) on conflict do nothing;
 return found;
end$$;
create or replace function cm365.claim14(src text) returns jsonb language plpgsql
set search_path=pg_catalog,cm365 as $$
declare j jobs14%rowtype;
begin
 perform 1 from sources where source=src for update;
 select * into j from jobs14 where source=src and finished is null order by revision desc limit 1 for update;
 if not found or j.available>clock_timestamp() or (j.attempts>=6 and j.token is null) then return null;end if;
 if j.attempts>=6 then
  update sources set failed=clock_timestamp() where source=src and revision<j.revision;
  update jobs14 set token=null,error_code='timeout' where source=src and revision=j.revision;
  return null;
 end if;
 update jobs14 set attempts=attempts+1,token=gen_random_uuid(),available=clock_timestamp()+interval '10 minutes'
 where source=src and revision=j.revision returning * into j;
 return jsonb_build_object('token',j.token,'revision',j.revision,'event',j.event_key);
end$$;
create or replace function cm365.finish14(src text,lease uuid,p jsonb) returns text language plpgsql
set search_path=pg_catalog,cm365 as $$
declare j jobs14%rowtype; last_rev bigint; err text;
begin
 select revision into strict last_rev from sources where source=src for update;
 select * into j from jobs14 where source=src and finished is null and token=lease and available>clock_timestamp() for update;
 if not found then return 'ignored';end if;
 if j.revision<=last_rev then
  update jobs14 set finished=now(),token=null where source=src and revision<=last_rev and finished is null;
  return 'obsolete';
 end if;
 if p is null then err:='unavailable';
 elsif p->>'source' is distinct from src or p->>'revision' is distinct from j.revision::text or p->'complete' is distinct from 'true'::jsonb then err:='incomplete';
 else
  begin
   if not cm365.receive(p) then err:='invalid';end if;
  exception when data_exception or integrity_constraint_violation or raise_exception then err:='invalid';
  end;
 end if;
 if err is null then
  update jobs14 set finished=clock_timestamp(),token=null,error_code=null where source=src and revision<=j.revision and finished is null;
  return 'accepted';
 end if;
 update sources set failed=clock_timestamp() where source=src and revision<j.revision;
 update jobs14 set token=null,error_code=err,available=clock_timestamp()+interval '5 minutes'*(1<<(attempts-1))
 where source=src and revision=j.revision;
 return case when j.attempts>=6 then 'blocked' else 'retry' end;
end$$;
revoke all on function cm365.request14(text,text,bigint),cm365.claim14(text),cm365.finish14(text,uuid,jsonb) from public,anon,authenticated,service_role;
create or replace function public.cm_finance_365(p jsonb) returns jsonb language plpgsql stable security definer
set search_path=pg_catalog,cm365 as $$
declare
 me uuid:=auth.uid(); lo date;hi date;today_ date:=(now() at time zone 'Europe/Berlin')::date;
 paid numeric;refunds numeric;reversals numeric;expenses numeric;fees numeric;outstanding numeric;forecast numeric;
 books_ok boolean;billing_ok boolean;plan_ok boolean; pending bigint; sources_ jsonb;
begin
 if me is null or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if public.is_platform_admin() is not true and not exists(select from cm362.team where uid=me and 'finance'=any(rights)) then raise insufficient_privilege;end if;
 lo:=(p->>'from')::date;hi:=(p->>'to')::date;
 if lo is null or hi is null or not isfinite(lo) or not isfinite(hi) or hi<lo or hi>lo+interval '10 years' then raise exception 'CM365_RANGE';end if;
 select success is not null and first_day<=least(hi,today_) and last_day>=lo and lo<=today_ into books_ok from sources where source='books';
 select success is not null and first_day<=least(hi,today_) and last_day>=lo and lo<=today_,
 success is not null and first_day<=hi and last_day>=greatest(lo,today_) and hi>=today_ into billing_ok,plan_ok from sources where source='billing';
 select coalesce(sum(cents) filter(where kind='receipt'),0),
 coalesce(sum(cents) filter(where kind='refund'),0),
 coalesce(sum(cents) filter(where kind='return'),0),
 coalesce(sum(cents) filter(where kind='expense'),0),
 coalesce(sum(cents) filter(where kind='fee'),0),
 coalesce(sum(cents) filter(where kind='due'),0),
 coalesce(sum(cents) filter(where kind='planned' and day>=today_),0),
 count(*) filter(where kind='unclear')
 into paid,refunds,reversals,expenses,fees,outstanding,forecast,pending
 from items where day between lo and hi;
 select jsonb_object_agg(source,jsonb_build_object('revision',revision,'sync',(select jsonb_build_object(
 'attempts',j.attempts,'available',j.available,'error',j.error_code,
 'state',case when j.token is not null and j.available>now() then 'working'
 when j.attempts>=6 then 'blocked' when j.available>now() then 'retry' else 'pending' end)
 from jobs14 j where j.source=sources.source and j.finished is null order by j.revision desc limit 1),
 'provider',provider,'success',success,'from',first_day,'to',last_day,
 'state',case when failed is not null then 'error' when success is null then 'missing'
 when success<now()-interval '24 hours' then 'stale'
 when first_day>lo or last_day<case when source='books' then least(hi,today_) else hi end then 'partial'
 when source='books' and pending>0 then 'unresolved' else 'ok' end))
 into sources_ from sources;
 return jsonb_build_object('sources',sources_,'today',today_,
 'income',case when books_ok then paid-refunds-reversals end,
 'expenses',case when books_ok then expenses+fees end,
 'balance',case when books_ok then paid-refunds-reversals-expenses-fees end,
 'receipts',case when books_ok then paid end,'refunds',case when books_ok then refunds end,
 'returns',case when books_ok then reversals end,'fees',case when books_ok then fees end,
 'operating',case when books_ok then expenses end,
 'due',case when billing_ok then outstanding end,'planned',case when plan_ok then forecast end,
 'unclear',pending,'details',coalesce((select jsonb_agg(to_jsonb(d)) from
 (select ref,day,cents from items where kind='unclear' and day between lo and hi order by day desc,ref limit 100) d),'[]'::jsonb));
end$$;
revoke all on function public.cm_finance_365(jsonb) from public,anon;
grant execute on function public.cm_finance_365(jsonb) to authenticated;
commit;

select to_regclass('cm365.jobs14') is not null as auftraege,
 not has_function_privilege('authenticated','cm365.claim14(text)','execute') as intern,
 position('jobs14' in pg_get_functiondef('public.cm_finance_365(jsonb)'::regprocedure))>0 as finanzansicht;
