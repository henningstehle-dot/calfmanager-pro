begin;
alter table public.farm_treatment_templates_320 add column if not exists dose_359 numeric check (dose_359 > 0), add column if not exists unit_359 text, add column if not exists archived_359 boolean not null default false;
-- Keep the existing scheduler and its medical history integration. A private
-- snapshot template is retained for every plan; never delete historical templates.
create or replace function public.schedule_treatment_359(p_farm_id uuid,p_calf_ids uuid[],p_template_id uuid,p_start_date date,p_days integer,p_times integer,p_dose numeric,p_unit text) returns integer
language plpgsql security definer set search_path='' as $$
declare t public.farm_treatment_templates_320%rowtype; snapshot uuid; c uuid; n integer:=0;
begin
 if not public.is_farm_member(p_farm_id) then raise exception 'Kein Zugriff'; end if;
 if p_days is null or p_days not between 1 and 90 or p_times is null or p_times not between 1 and 6 or p_dose is null or p_dose <= 0 or p_dose > 100000 or p_unit is null or p_unit not in ('ml','mg','g','Stück','I.E.') or p_start_date is null or coalesce(cardinality(p_calf_ids),0) not between 1 and 100 then raise exception 'Ungültige Behandlungsdaten'; end if;
 select * into t from public.farm_treatment_templates_320 where id=p_template_id and farm_id=p_farm_id and not archived_359;
 if not found then raise exception 'Vorlage nicht verfügbar'; end if;
 if exists(select 1 from unnest(p_calf_ids) as x(id) where not exists(select 1 from public.calves animal where animal.id=x.id and animal.farm_id=p_farm_id and animal.status='active' and animal.archived_at is null)) then raise exception 'Nur aktive Kälber des Betriebs zulässig'; end if;
 insert into public.farm_treatment_templates_320(farm_id,name,days,times_per_day,notes,is_halocur,dose_359,unit_359,archived_359)
 values(p_farm_id,left(t.name,65)||' · '||p_dose::text||' '||p_unit,p_days,p_times,concat_ws(E'\n',t.notes,'Geplante Menge je Anwendung: '||p_dose::text||' '||p_unit),false,p_dose,p_unit,true) returning id into snapshot;
 for c in select distinct unnest(p_calf_ids) loop
  n:=n+public.schedule_treatment_320(p_farm_id,c,snapshot,p_start_date);
 end loop;
 return n;
end $$;
revoke all on function public.schedule_treatment_359(uuid,uuid[],uuid,date,integer,integer,numeric,text) from public,anon;
grant execute on function public.schedule_treatment_359(uuid,uuid[],uuid,date,integer,integer,numeric,text) to authenticated;
commit;
