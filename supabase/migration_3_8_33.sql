begin;
create table if not exists public.routine_defaults_3833(
 farm_id uuid not null references public.farms(id) on delete cascade,
 name text not null check(length(name) between 1 and 36),
 dose numeric not null check(dose between 0.000001 and 100000),
 unit text not null check(unit in ('ml','mg','g','Stück','I.E.')),
 days int not null check(days between 1 and 90),runs int not null check(runs between 1 and 6),
 life int check(life between 1 and 366),primary key(farm_id,name));
alter table public.routine_defaults_3833 enable row level security;
revoke all on public.routine_defaults_3833 from public,anon,authenticated;
grant select,insert,update on public.routine_defaults_3833 to authenticated;
drop policy if exists members33 on public.routine_defaults_3833;
create policy members33 on public.routine_defaults_3833 to authenticated using(public.is_farm_member(farm_id))
with check(public.is_farm_member(farm_id) and (name='Halocur' or exists(select from public.routine_names_3831 r where r.farm_id=routine_defaults_3833.farm_id and r.name=routine_defaults_3833.name)));
create table if not exists public.course_links_3833(farm_id uuid references public.farms(id) on delete cascade,calf_id uuid,plan_id uuid,case_id uuid not null,label text not null,primary key(farm_id,calf_id,plan_id));
alter table public.course_links_3833 enable row level security;
revoke all on public.course_links_3833 from public,anon,authenticated;
create or replace function public.report_illness_3828(p_farm_id uuid,p_calf_id uuid,p_code text,p_day date,p_revision integer,p_templates jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 today_de date:=(statement_timestamp() at time zone 'Europe/Berlin')::date;
 prior_ids uuid[]; meds text[]:='{}'; cid uuid; plan jsonb; s jsonb; t public.farm_treatment_templates_320;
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
 if exists(select from public.calf_health_cases c where c.farm_id=p_farm_id and c.calf_id=p_calf_id and lower(btrim(c.diagnosis))=lower(plan->>'label') and c.status in ('open','in_treatment'))
 or exists(select from public.health_reports_3822 h join public.calf_health_cases c on c.id=h.case_id and c.farm_id=h.farm_id where h.farm_id=p_farm_id and h.calf_id=p_calf_id and h.code=p_code and c.status in ('open','in_treatment'))
 then raise exception 'Erkrankung bereits offen. Bitte im Profil prüfen.'; end if;
 update public.calves set health_status='red' where farm_id=p_farm_id and id=p_calf_id;
 if jsonb_array_length(plan->'steps')=0 then
  plan:=jsonb_set(plan,'{steps}',jsonb_build_array(jsonb_build_object('kind','task','name','Behandlung festlegen · '||(plan->>'label'),'days',1,'runs',1,'offset',0)));
 end if;
 insert into public.calf_health_cases(farm_id,calf_id,onset_date,diagnosis,status)
 values(p_farm_id,p_calf_id,p_day,plan->>'label','open') returning id into cid;
 select coalesce(array_agg(id),'{}') into prior_ids from public.calf_treatment_plans_320 where farm_id=p_farm_id and calf_id=p_calf_id;
 for s in select value from jsonb_array_elements(plan->'steps') loop
  first_day:=p_day+(s->>'offset')::int;
  days:=(s->>'days')::int; runs:=(s->>'runs')::int;
  title:=s->>'name'; memo:=nullif(s->>'note','');
  if s->>'kind' in ('dose','treatment') then
   if s->>'kind'='treatment' then select name into title from public.farm_treatment_templates_320 where farm_id=p_farm_id and id=(s->>'template')::uuid;end if;
   if lower(btrim(title))=any(meds) then raise exception 'Medikament doppelt im Plan. Bitte prüfen.';end if;
   meds:=array_append(meds,lower(btrim(title)));
  end if;
  if s->>'kind'='task' then
   insert into public.calf_task_assignments_322(farm_id,calf_id,group_id,name,notes,recurring,times_per_day,starts_on,ends_on,created_by)
   values(p_farm_id,p_calf_id,gen_random_uuid(),title,memo,days*runs>1,runs,first_day,first_day+days-1,auth.uid());
  elsif s->>'kind'='check' then
   insert into public.calf_followups(farm_id,calf_id,health_case_id,due_on,title,notes)
   select p_farm_id,p_calf_id,cid,first_day+d,title||case when runs>1 then ' · '||r||'/'||runs else '' end,memo
    from generate_series(0,days-1) d cross join generate_series(1,runs) r;
  elsif s->>'kind'='dose' then
   if public.book_3824(p_farm_id,gen_random_uuid(),jsonb_build_object('kind','treatment','name',title,'ids',jsonb_build_array(p_calf_id),'day',first_day,'days',days,'runs',runs,'note',memo,'dose',s->>'dose','unit',s->>'unit')) is not true then raise exception 'Behandlung nicht angelegt';end if;
   title:=title||' · '||(s->>'dose')||' '||(s->>'unit');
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
 insert into public.course_links_3833
 select p_farm_id,p_calf_id,id,cid,plan->>'label' from public.calf_treatment_plans_320
 where farm_id=p_farm_id and calf_id=p_calf_id and not(id=any(prior_ids));
 if details<>'' then update public.calf_health_cases set notes=rtrim(details,E'\n') where id=cid and farm_id=p_farm_id; end if;
 insert into public.health_reports_3822 values(p_farm_id,p_calf_id,p_code,p_day,cid,auth.uid(),plan);
 return cid;
end $$;
revoke all on function public.report_illness_3828(uuid,uuid,text,date,integer,jsonb) from public,anon;
grant execute on function public.report_illness_3828(uuid,uuid,text,date,integer,jsonb) to authenticated;
create or replace function public.list_farm_tasks_3818(p_farm_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not coalesce(public.is_farm_member(p_farm_id),false) then
  raise exception 'Kein Zugriff' using errcode='42501';
 end if;
 result:=public.list_farm_tasks_340(p_farm_id);
 return jsonb_set(result,'{rows}',coalesce((
  select jsonb_agg((case when q.box_id is not null then r.item || jsonb_build_object('box_id',q.box_id,'name',case when b.archived_at is null and b.id is not null then left(b.name,50)||' · '||(q.payload->>'name') else r.item->>'name' end)
    when t.id is null then r.item else
    r.item || jsonb_build_object('treatment_batch',t.id) end) || (case when link.case_id is null then '{}'::jsonb else jsonb_build_object('case33',link.case_id,'diagnosis33',link.label) end) order by r.ord)
  from jsonb_array_elements(result->'rows') with ordinality r(item,ord)
  left join public.farm_work_orders_340 w on w.farm_id=p_farm_id and r.item->>'source'='farm' and w.id=nullif(r.item->>'assignment_id','')::uuid
  left join public.task_bookings_3824 q on q.farm_id=p_farm_id and q.request_id=w.request_id and q.payload->>'kind'='box'
  left join public.farm_boxes b on b.farm_id=p_farm_id and b.id=q.box_id
  left join public.calf_treatment_plans_320 p on p.farm_id=p_farm_id
    and r.item->>'source'='legacy' and r.item->>'is_treatment'='true'
    and p.id::text=r.item->>'group_id' and p.calf_id::text=r.item->>'calf_id'
  left join public.course_links_3833 link on link.farm_id=p_farm_id and link.calf_id=p.calf_id and link.plan_id=p.id
  left join public.farm_treatment_templates_320 t on t.id=p.template_id
    and t.farm_id=p_farm_id and t.archived_359 and t.dose_359 is not null
    and t.notes like '%Geplante Menge je Anwendung: %'
 ),'[]'::jsonb));
end $$;
revoke all on function public.list_farm_tasks_3818(uuid) from public,anon;
grant execute on function public.list_farm_tasks_3818(uuid) to authenticated;
commit;

