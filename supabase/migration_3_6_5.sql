-- CalfManager Pro 3.6.5 · ausschließlich lesende Finanzansicht
begin;
do $$begin
 if to_regnamespace('cm361') is not null or to_regprocedure('public.cm_tariff_364(jsonb)') is null then
  raise exception 'Stand 3.6.4 ohne Testsimulator erforderlich';end if;
end$$;
create schema if not exists cm365;
revoke all on schema cm365 from public,anon,authenticated;
create table if not exists cm365.sources(
 source text primary key check(source in ('books','billing')),
 revision bigint not null default 0, success timestamptz, first_day date,last_day date,
 failed timestamptz, provider text check(length(provider) between 1 and 80)
);
insert into cm365.sources(source) values('books'),('billing') on conflict do nothing;
create table if not exists cm365.items(
 source text not null references cm365.sources,ref text not null check(length(ref) between 1 and 160),
 kind text not null,day date not null,cents bigint not null check(cents between 1 and 999999999999),
 primary key(source,ref),
 check((source='books' and kind in ('receipt','refund','return','expense','fee','unclear')) or
       (source='billing' and kind in ('due','planned'))));
create index if not exists cm365_period on cm365.items(source,day);
alter table cm365.sources enable row level security;
alter table cm365.items enable row level security;
revoke all on all tables in schema cm365 from public,anon,authenticated;

-- Private Übergabe vollständiger, normalisierter Datenstände durch einen späteren Adapter.
-- Keine Anmeldung aus der App, keine Einzelimporte von Belegen, keine Einzugserlaubnis.
create or replace function cm365.receive(p jsonb) returns boolean language plpgsql
set search_path=pg_catalog,cm365 as $$
declare s sources%rowtype; a date; b date; v bigint; n int;today_ date:=(now() at time zone 'Europe/Berlin')::date;
begin
 select * into s from sources where source=p->>'source' for update;
 if not found then raise exception 'Unbekannte Quelle';end if;
 v:=(p->>'revision')::bigint;
 if v is null then raise exception 'Revision fehlt';end if;
 if v<=s.revision then return false;end if;
 if p->'complete' is distinct from 'true'::jsonb then
  update sources set failed=clock_timestamp() where source=s.source;
  return false;
 end if;
 a:=(p->>'from')::date;b:=(p->>'to')::date;
 if a is null or b is null or not isfinite(a) or not isfinite(b) or a>b or a>s.first_day or b<s.last_day or
    p->>'product' is distinct from 'CalfManager Pro' or p->>'currency' is distinct from 'EUR' or
    nullif(btrim(p->>'provider'),'') is null or (s.provider is not null and s.provider is distinct from p->>'provider') or
    jsonb_typeof(p->'items') is distinct from 'array' or jsonb_array_length(p->'items') is distinct from (p->>'count')::int
 then raise exception 'Unvollständige oder abweichende Quelle';end if;
 if exists(select from jsonb_array_elements(p->'items') e where e->>'product' is distinct from 'CalfManager Pro'
      or e->>'currency' is distinct from 'EUR' or btrim(e->>'ref')=''
      or (e->>'day')::date not between a and b or (e->>'kind'<>'planned' and (e->>'day')::date>today_)
      or (s.source='books' and e->'booked' is distinct from 'true'::jsonb))
 then raise exception 'Falsche Zuordnung, Währung oder Periode';end if;
 delete from items where source=s.source;
 insert into items(source,ref,kind,day,cents)
 select s.source,btrim(e->>'ref'),case when s.source='books' and e->'matched' is distinct from 'true'::jsonb then 'unclear' else e->>'kind' end,
 (e->>'day')::date,(e->>'cents')::bigint from jsonb_array_elements(p->'items') e;
 get diagnostics n=row_count;
 if n<>(p->>'count')::int then raise exception 'Kontrollsumme unvollständig';end if;
 update sources set success=clock_timestamp(),failed=null,revision=v,provider=p->>'provider',first_day=a,last_day=b where source=s.source;
 return true;
end$$;
revoke all on function cm365.receive(jsonb) from public,anon,authenticated;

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
 select jsonb_object_agg(source,jsonb_build_object('provider',provider,'success',success,'from',first_day,'to',last_day,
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
