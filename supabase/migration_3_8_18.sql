begin;
-- Keep individual plan IDs intact. Only the archived per-call snapshot
-- produced by schedule_treatment_359 identifies a shared booking.
create or replace function public.list_farm_tasks_3818(p_farm_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not coalesce(public.is_farm_member(p_farm_id),false) then
  raise exception 'Kein Zugriff' using errcode='42501';
 end if;
 result:=public.list_farm_tasks_340(p_farm_id);
 return jsonb_set(result,'{rows}',coalesce((
  select jsonb_agg(case when t.id is null then r.item else
    r.item || jsonb_build_object('treatment_batch',t.id) end order by r.ord)
  from jsonb_array_elements(result->'rows') with ordinality r(item,ord)
  left join public.calf_treatment_plans_320 p on p.farm_id=p_farm_id
    and r.item->>'source'='legacy' and r.item->>'is_treatment'='true'
    and p.id::text=r.item->>'group_id' and p.calf_id::text=r.item->>'calf_id'
  left join public.farm_treatment_templates_320 t on t.id=p.template_id
    and t.farm_id=p_farm_id and t.archived_359 and t.dose_359 is not null
    and t.notes like '%Geplante Menge je Anwendung: %'
 ),'[]'::jsonb));
end $$;
revoke all on function public.list_farm_tasks_3818(uuid) from public,anon;
grant execute on function public.list_farm_tasks_3818(uuid) to authenticated;
commit;
