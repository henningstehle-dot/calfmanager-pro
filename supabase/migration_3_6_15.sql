-- 3.6.15: Rechte der Browserrollen und gezielte Indizes
begin;
set local lock_timeout='5s';
do $$begin
 if to_regclass('cm365.jobs14') is null then raise exception '3.6.14 fehlt';end if;
end$$;
revoke all on cm363.profile,cm364.contracts,cm365.items,cm365.sources,cm365.jobs14 from public,anon,authenticated;
revoke all on function cm364.snapshot(jsonb),cm365.receive(jsonb),cm365.request14(text,text,bigint),
 cm365.claim14(text),cm365.finish14(text,uuid,jsonb) from public,anon,authenticated;
revoke all on function public.cm_finance_365(jsonb),public.cm_contract_3613(uuid),public.cm_portal_363(jsonb) from public,anon;
grant execute on function public.cm_finance_365(jsonb),public.cm_contract_3613(uuid),public.cm_portal_363(jsonb) to authenticated;
alter table cm363.profile enable row level security;
alter table cm364.contracts enable row level security;
alter table cm365.items enable row level security;
alter table cm365.sources enable row level security;
alter table cm365.jobs14 enable row level security;
create index if not exists log_farm3615 on cm362.log(farm,id desc);
create index if not exists notes_farm3615 on cm362.log(farm) where action='Notiz';
create index if not exists days3615 on cm365.items(day) include(kind,cents);
create index if not exists unclear3615 on cm365.items(day desc,ref) where kind='unclear';
commit;
select
 (select count(*)=5 and bool_and(c.relrowsecurity and not has_table_privilege('authenticated',c.oid,'select') and not has_table_privilege('anon',c.oid,'select'))
 from pg_class c where c.oid in ('cm363.profile'::regclass,'cm364.contracts'::regclass,'cm365.items'::regclass,'cm365.sources'::regclass,'cm365.jobs14'::regclass)) as zeilenschutz,
 (select bool_and(not has_function_privilege('anon',f,'execute') and has_function_privilege('authenticated',f,'execute')) from unnest(array['public.cm_finance_365(jsonb)','public.cm_contract_3613(uuid)','public.cm_portal_363(jsonb)']) f) as zugang,
 (select count(*)=4 and bool_and(indisvalid) from pg_index where indexrelid in ('cm362.log_farm3615'::regclass,'cm362.notes_farm3615'::regclass,'cm365.days3615'::regclass,'cm365.unclear3615'::regclass)) as indizes;
