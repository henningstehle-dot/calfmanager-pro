-- 3.6.13 · Nur lesende Vertragsansicht. Keine Änderung von Verträgen.
begin;
do $$begin
 if to_regprocedure('public.cm_trial_3612(uuid)') is null then raise exception '3.6.12 fehlt';end if;
end$$;
create or replace function public.cm_contract_3613(f uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare c cm364.contracts%rowtype;
begin
 if auth.uid() is null then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 perform 1 from public.farm_members where farm_id=f and user_id=auth.uid() and role='owner' for share;
 if not found then raise insufficient_privilege;end if;
 select * into c from cm364.contracts where farm=f and started is not null;
 if not found then return jsonb_build_object('state','none');end if;
 return jsonb_build_object(
 'state',case when c.ends<=now() then 'ended' when c.cancelled is not null then 'cancelled'
 when c.ends is not null then 'ending' else 'active' end,
 'cycle',c.cycle,'start',c.started,'renewal',c.renewal,'end',c.ends,'cancelled',c.cancelled,
 'checked',c.checked,'problem',c.problem,'payment',c.payment,
 'estimate',case when c.ends is null and c.cancelled is null and c.renewal>now() then c.renewal end);
end$$;
revoke all on function public.cm_contract_3613(uuid) from public,anon;
grant execute on function public.cm_contract_3613(uuid) to authenticated;
commit;
select has_function_privilege('authenticated','public.cm_contract_3613(uuid)','execute') as portal,
 not has_function_privilege('anon','public.cm_contract_3613(uuid)','execute') as anonym_gesperrt;
