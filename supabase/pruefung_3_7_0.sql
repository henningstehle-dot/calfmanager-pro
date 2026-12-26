-- 3.7.0 · Nur lesende Prüfung im SQL Editor. Keine Betriebs- oder Kundendaten in der Ausgabe.
with core as (
 select count(*)=4 and bool_and(relrowsecurity) ok from pg_class
 where relnamespace='public'::regnamespace and relname in ('farms','farm_members','calves','calf_events') and relkind in ('r','p')
), private_tables as (
 select count(*)=5 and bool_and(relrowsecurity and not has_table_privilege('authenticated',oid,'select') and not has_table_privilege('anon',oid,'select')) ok
 from pg_class where oid in (to_regclass('cm363.profile'),to_regclass('cm364.contracts'),to_regclass('cm365.items'),to_regclass('cm365.sources'),to_regclass('cm365.jobs14'))
), endpoints as (
 select bool_and(fn is not null and has_function_privilege('authenticated',fn,'execute') and not has_function_privilege('anon',fn,'execute')) ok
 from (select to_regprocedure(n) fn from unnest(array['public.cm_finance_365(jsonb)','public.cm_contract_3613(uuid)','public.cm_trial_3612(uuid)','public.cm_portal_363(jsonb)']) n) x
), latest as (select made,missing from cm_safe16.copies order by made desc limit 1)
select core.ok as kernschutz,private_tables.ok as finanzschutz,endpoints.ok as zugangsrechte,
 (select count(*)=2 from pg_trigger where tgenabled in ('O','A') and ((tgname='cm_setup3612' and tgrelid=to_regclass('public.farms')) or (tgname='cm_owner3612' and tgrelid=to_regclass('public.farm_members')))) as testphase,
 (select count(*)=4 and bool_and(indisvalid) from pg_index where indexrelid in (to_regclass('cm362.log_farm3615'),to_regclass('cm362.notes_farm3615'),to_regclass('cm365.days3615'),to_regclass('cm365.unclear3615'))) as indizes,
 exists(select from latest where made between now()-interval '26 hours' and now() and cardinality(missing)=0) as tagessicherung
from core,private_tables,endpoints;
