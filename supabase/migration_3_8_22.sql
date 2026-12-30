-- 3.8.22 · nach 3.8.21. Eine Meldung und alle geplanten Schritte in einer Transaktion.
begin;
create table if not exists public.health_reports_3822(
 farm_id uuid not null references public.farms(id) on delete cascade,
 calf_id uuid not null, code text not null, reported_on date not null,
 case_id uuid not null, actor uuid not null, snapshot jsonb not null,
 primary key(farm_id,calf_id,code,reported_on),
 foreign key(farm_id,case_id) references public.calf_health_cases(farm_id,id) on delete cascade
);
alter table public.health_reports_3822 enable row level security;
revoke all on public.health_reports_3822 from public,anon,authenticated;
create or replace function public.report_illness_3822(p_farm_id uuid,p_calf_id uuid,p_code text,p_day date,p_revision integer,p_templates jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 today_de date:=(statement_timestamp() at time zone 'Europe/Berlin')::date;
 cid uuid; plan jsonb; s jsonb; t public.farm_treatment_templates_320;
 first_day date; days integer; runs integer; title text; memo text; details text:='';
begin
 if auth.uid() is null or public.is_farm_member(p_farm_id) is not true then raise insufficient_privilege; end if;
 if p_day is distinct from today_de then raise exception 'Datum geändert. Bitte neu öffnen.';end if;
 perform 1 from public.calves where farm_id=p_farm_id and id=p_calf_id and status='active' and archived_at is null for update;
 if not found then raise exception 'Kalb nicht aktiv';end if;
 select case_id into cid from public.health_reports_3822 where farm_id=p_farm_id and calf_id=p_calf_id and code=p_code and reported_on=p_day;
 if found then raise exception 'Für dieses Kalb heute bereits erfasst. Bitte im Profil prüfen.'; end if;
 perform 1 from public.health_plans_3821 where farm_id=p_farm_id and code=p_code for share;
 select value into plan from jsonb_array_elements(public.health_catalog_get_3821(p_farm_id)) where value->>'code'=p_code;
 if plan is null or p_revision is distinct from (plan->>'revision')::int then raise exception 'Maßnahmenplan geändert. Bitte neu öffnen.';end if;
 insert into public.calf_health_cases(farm_id,calf_id,onset_date,diagnosis,status)
 values(p_farm_id,p_calf_id,p_day,plan->>'label','open') returning id into cid;
 for s in select value from jsonb_array_elements(plan->'steps') loop
  first_day:=p_day+(s->>'offset')::int;
  days:=(s->>'days')::int; runs:=(s->>'runs')::int;
  title:=s->>'name'; memo:=nullif(s->>'note','');
  if s->>'kind'='task' then
   insert into public.calf_task_assignments_322(farm_id,calf_id,group_id,name,notes,recurring,times_per_day,starts_on,ends_on,created_by)
   values(p_farm_id,p_calf_id,gen_random_uuid(),title,memo,days*runs>1,runs,first_day,first_day+days-1,auth.uid());
  elsif s->>'kind'='check' then
   insert into public.calf_followups(farm_id,calf_id,health_case_id,due_on,title,notes)
   select p_farm_id,p_calf_id,cid,first_day+d,title||case when runs>1 then ' · '||r||'/'||runs else '' end,memo
    from generate_series(0,days-1) d cross join generate_series(1,runs) r;
  elsif s->>'kind'='treatment' then
   select * into t from public.farm_treatment_templates_320 where farm_id=p_farm_id and id=(s->>'template')::uuid and not archived_359 for share;
   if not found or t.dose_359 is null or t.unit_359 is null or
     (p_templates->(s->>'template')) is distinct from jsonb_build_array(t.name,t.dose_359,t.unit_359,t.notes)
    then raise exception 'Behandlungsvorlage prüfen und neu öffnen.';end if;
   title:=t.name||' · '||t.dose_359||' '||t.unit_359;
   if coalesce(public.schedule_treatment_359(p_farm_id,array[p_calf_id],t.id,first_day,days,runs,t.dose_359,t.unit_359),0)<1
    then raise exception 'Behandlung nicht angelegt';end if;
  else raise exception 'Unbekannte Maßnahme';end if;
  details:=details||concat_ws(' · ',title, to_char(first_day,'DD.MM.YYYY'),days||' Tag(e)',runs||'× täglich',memo)||E'\n';
 end loop;
 if details<>'' then update public.calf_health_cases set notes=rtrim(details,E'\n') where id=cid and farm_id=p_farm_id; end if;
 insert into public.health_reports_3822 values(p_farm_id,p_calf_id,p_code,p_day,cid,auth.uid(),plan);
 return cid;
end $$;
revoke all on function public.report_illness_3822(uuid,uuid,text,date,integer,jsonb) from public,anon;
grant execute on function public.report_illness_3822(uuid,uuid,text,date,integer,jsonb) to authenticated;
commit;
