begin;
-- Ausfälle getrennt von Durchführungen speichern. Keine erfundenen Gaben.
create table if not exists public.task_skips_3819(
 farm_id uuid not null references public.farms(id) on delete cascade,
 source text not null, target uuid not null, due_on date not null, run integer not null,
 skipped_at timestamptz not null default clock_timestamp(), actor uuid not null,
 primary key(farm_id,source,target,due_on,run));
alter table public.task_skips_3819 enable row level security;
revoke all on public.task_skips_3819 from public,anon,authenticated;
create or replace function public.list_farm_tasks_322(p_farm_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_today date := (statement_timestamp() at time zone 'Europe/Berlin')::date;
  v_rows jsonb;
begin
  if auth.uid() is null or not public.is_farm_member(p_farm_id) then
    raise exception 'Kein Zugriff auf diesen Betrieb.' using errcode = '42501';
  end if;
  with assignments as (
    select a.*, c.ear_tag, c.box_id
    from public.calf_task_assignments_322 a
    join public.calves c on c.id = a.calf_id and c.farm_id = a.farm_id
    where a.farm_id = p_farm_id and a.ended_at is null and c.status = 'active' and c.archived_at is null
  ), assignment_dates as (
    -- Für geplante Serien genügt der erste künftige Tag. Vergangene offene
    -- Durchführungen bleiben sichtbar und werden niemals fiktiv quittiert.
    select a.*, a.starts_on + series.day_offset as planned_date
    from assignments a
    cross join lateral generate_series(0, least(coalesce(a.ends_on, v_today), v_today) - a.starts_on)
      as series(day_offset)
    union all
    select a.*, greatest(a.starts_on, v_today + 1)
    from assignments a
    where a.ends_on is null or greatest(a.starts_on, v_today + 1) <= a.ends_on
  ), open_tasks as (
    select 'assignment'::text as source, a.id as assignment_id, null::uuid as event_id,
      a.group_id::text as group_id, a.calf_id, a.ear_tag, a.box_id, a.name, a.notes,
      a.planned_date as due_date, runs.occurrence, a.times_per_day,
      case when a.recurring and a.ends_on is not null then a.planned_date - a.starts_on + 1 end as treatment_day,
      case when a.recurring and a.ends_on is not null then a.ends_on - a.starts_on + 1 end as treatment_days,
      null::timestamptz as completed_at, null::date as completed_on,
      null::uuid as completed_by, null::text as completed_by_name,
      case when a.planned_date < v_today then 'overdue'
        when a.planned_date = v_today then 'today' else 'planned' end as category,
      false as is_treatment, true as can_end, null::text as priority
    from assignment_dates a
    cross join lateral generate_series(1, a.times_per_day) as runs(occurrence)
    where not exists(select from public.task_skips_3819 x where x.farm_id=p_farm_id and x.source='assignment' and x.target=a.id and x.due_on=a.planned_date and x.run=runs.occurrence)
    and not exists (
      select 1 from public.calf_events e
      where e.task_assignment_id_322 = a.id and e.due_date = a.planned_date
        and e.task_occurrence_322 = runs.occurrence
    )
  ), vaccines as (
    select 'vaccination'::text, null::uuid, v.id, null::text, c.id, c.ear_tag, c.box_id,
      'Folgeimpfung: ' || v.vaccine_name, v.notes, v.next_due_on,
      null::integer, null::integer, null::integer, null::integer,
      null::timestamptz, null::date, null::uuid, null::text,
      case when v.next_due_on < v_today then 'overdue'
        when v.next_due_on = v_today then 'today' else 'planned' end,
      false, false, null::text
    from public.calf_vaccinations v
    join public.calves c on c.id = v.calf_id and c.farm_id = v.farm_id
    where v.farm_id = p_farm_id and v.next_due_on is not null and c.status = 'active' and c.archived_at is null
      and not exists (
        select 1 from public.calf_vaccinations later
        where later.farm_id = v.farm_id and later.calf_id = v.calf_id
          and later.administered_on > v.administered_on
          and (later.medicine_id = v.medicine_id or
            lower(btrim(later.vaccine_name)) = lower(btrim(v.vaccine_name)))
      )
  ), all_tasks as (
    select * from open_tasks
    union all select * from public._assignment_completed_rows_322(p_farm_id, null, v_today)
    union all select * from public._legacy_task_rows_322(p_farm_id, null, v_today) l
      where l.category <> 'completed' or l.completed_on = v_today
    union all select * from public._followup_task_rows_322(p_farm_id, null, v_today) f
      where f.category <> 'completed' or f.completed_on = v_today
    union all select * from vaccines
  )
  select coalesce(jsonb_agg(to_jsonb(t) order by
    t.due_date, (t.priority = 'urgent') desc nulls last, t.ear_tag, t.name, t.occurrence), '[]'::jsonb)
  into v_rows from all_tasks t;

  return jsonb_build_object('today', v_today, 'rows', v_rows);
end;
$$;
create or replace function public.list_farm_tasks_340(p_farm_id uuid,p_category text default null,p_offset integer default 0,p_after_due date default null,p_after_order uuid default null,p_after_occurrence integer default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare base jsonb; extra jsonb; counts jsonb; done_today bigint; d date := (now() at time zone 'Europe/Berlin')::date;
begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 if (p_after_due is not null and (p_after_order is null or p_after_occurrence is null or p_category is null)) then raise exception 'Ungültiger Cursor'; end if;
 if p_offset is null or p_offset<0 or (p_category is not null and p_category not in ('today','overdue','planned','completed')) then raise exception 'Ungültige Seite'; end if;
 base:=case when p_category is null then public.list_farm_tasks_322(p_farm_id) else jsonb_build_object('today',d,'rows','[]'::jsonb) end;
 if p_category is null then
  base:=jsonb_set(base,'{rows}',coalesce((select jsonb_agg(r.value || jsonb_build_object('recurring',a.recurring) order by r.ordinality) from jsonb_array_elements(base->'rows') with ordinality r(value,ordinality) left join public.calf_task_assignments_322 a on a.farm_id=p_farm_id and a.id::text=r.value->>'assignment_id' and r.value->>'source'='assignment'),'[]'::jsonb));
 end if;
 with dates as (select a.*, a.starts_on+s.n as due from public.farm_work_orders_340 a cross join lateral generate_series(0,least(coalesce(a.ends_on,d),d)-a.starts_on) s(n) where a.farm_id=p_farm_id and a.ended_at is null
 union all select a.*,greatest(a.starts_on,d+1) from public.farm_work_orders_340 a where a.farm_id=p_farm_id and a.ended_at is null and (a.ends_on is null or greatest(a.starts_on,d+1)<=a.ends_on)),
 items as (select a.id,a.name,a.notes,a.due,r.n as occurrence,a.times_per_day,a.recurring,null::timestamptz as completed_at,null::uuid as completed_by,case when a.due<d then 'overdue' when a.due=d then 'today' else 'planned' end as category,true as can_end from dates a cross join lateral generate_series(1,a.times_per_day) r(n) where not exists(select from public.task_skips_3819 x where x.farm_id=p_farm_id and x.source='farm' and x.target=a.id and x.due_on=a.due and x.run=r.n) and not exists(select 1 from public.farm_work_done_340 c where c.farm_id=p_farm_id and c.order_id=a.id and c.due_date=a.due and c.occurrence=r.n)
 union all select a.id,a.name,a.notes,c.due_date,c.occurrence,a.times_per_day,a.recurring,c.completed_at,c.completed_by,'completed',false from public.farm_work_done_340 c join public.farm_work_orders_340 a on a.farm_id=c.farm_id and a.id=c.order_id where c.farm_id=p_farm_id and (c.completed_at at time zone 'Europe/Berlin')::date=d)
 , ranked as (select *,row_number() over(partition by category order by due,id,occurrence) as rn from items where p_after_due is null or (due,id,occurrence)>(p_after_due,p_after_order,p_after_occurrence)), stats as (select coalesce(jsonb_object_agg(category,n),'{}'::jsonb) as counts from (select category,count(*) n from items group by category) c)
 select coalesce(jsonb_agg(jsonb_build_object('source','farm','assignment_id',id,'event_id',null,'group_id',null,'calf_id','','ear_tag','Betrieb','box_id',null,'name',name,'notes',notes,'due_date',due,'occurrence',occurrence,'times_per_day',times_per_day,'recurring',recurring,'treatment_day',null,'treatment_days',null,'completed_at',completed_at,'completed_on',(completed_at at time zone 'Europe/Berlin')::date,'completed_by',completed_by,'completed_by_name',public._task_actor_name_322(completed_by),'category',category,'is_treatment',false,'can_end',can_end) order by category,rn), '[]'::jsonb), (select stats.counts from stats), (select count(*) from items where category='completed' and due=d) into extra,counts,done_today from ranked where (p_category is null or category=p_category) and rn>p_offset and rn<=p_offset::bigint+200;
 return jsonb_set(base,'{rows}',(base->'rows')||extra)||jsonb_build_object('farmCounts',counts,'farmDoneToday',done_today);
end $$;
create or replace function public.resolve_tasks_3819(p_farm_id uuid, p_tasks jsonb,p_skip boolean) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_today date := (statement_timestamp() at time zone 'Europe/Berlin')::date;
  v_key record;
  v_assignment public.calf_task_assignments_322%rowtype;
  v_event public.calf_events%rowtype;
  v_followup public.calf_followups%rowtype;
  v_count integer := 0;
begin
  if p_skip is null or v_actor is null or not coalesce(public.is_farm_member(p_farm_id),false) then
    raise exception 'Kein Zugriff auf diesen Betrieb.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_tasks) is distinct from 'array' or jsonb_array_length(p_tasks) = 0 then
    raise exception 'Bitte mindestens eine Durchführung auswählen.' using errcode = '22023';
  end if;

  -- Die stabile Reihenfolge vermeidet unterschiedliche Sperrreihenfolgen
  -- bei gleichzeitigen Gruppenbestätigungen.
  for v_key in
    select distinct coalesce(k.source, case when k.assignment_id is not null then 'assignment' else 'legacy' end) as source,
      k.assignment_id, k.event_id, k.due_date, k.occurrence
    from jsonb_to_recordset(p_tasks) as k(source text, assignment_id uuid, event_id uuid, due_date date, occurrence integer)
    order by source, assignment_id, event_id, due_date, occurrence
  loop
    if v_key.due_date is null or (p_skip and v_key.due_date <= v_today) then
      raise exception 'Termin geändert. Bitte neu laden.' using errcode = '22023';
    end if;

    if v_key.source = 'assignment' and v_key.assignment_id is not null and v_key.event_id is null then
      select a.* into v_assignment from public.calf_task_assignments_322 a
      join public.calves c on c.id = a.calf_id and c.farm_id = a.farm_id
      where a.farm_id = p_farm_id and a.id = v_key.assignment_id and c.status = 'active' and c.archived_at is null
      for update of a for share of c;
      if not found or v_key.occurrence is null or v_key.occurrence not between 1 and v_assignment.times_per_day
        or v_key.due_date < v_assignment.starts_on
        or (v_assignment.ends_on is not null and v_key.due_date > v_assignment.ends_on)
      then
        raise exception 'Diese Durchführung gehört zu keiner gültigen Aufgabe.' using errcode = '22023';
      end if;
      if exists (
        select 1 from public.calf_events e where e.task_assignment_id_322 = v_assignment.id
          and e.due_date = v_key.due_date and e.task_occurrence_322 = v_key.occurrence
      ) then
        continue;
      end if;
      if v_assignment.ended_at is not null then
        raise exception 'Diese Aufgabe ist beendet.' using errcode = '22023';
      end if;

      if exists(select from public.task_skips_3819 x where x.farm_id=p_farm_id and x.source='assignment' and x.target=v_assignment.id and x.due_on=v_key.due_date and x.run=v_key.occurrence) then continue; end if;
      if p_skip then
        insert into public.task_skips_3819(farm_id,source,target,due_on,run,actor) values(p_farm_id,'assignment',v_assignment.id,v_key.due_date,v_key.occurrence,v_actor);
        v_count:=v_count+1; continue;
      end if;
      insert into public.calf_events (
        farm_id, calf_id, event_date, kind, details, task_status, priority,
        due_date, task_assignment_id_322, task_occurrence_322
      ) values (
        p_farm_id, v_assignment.calf_id, v_today, 'task',
        concat_ws(chr(10), v_assignment.name, v_assignment.notes), 'done', 'normal',
        v_key.due_date, v_assignment.id, v_key.occurrence
      )
      on conflict (task_assignment_id_322, due_date, task_occurrence_322)
        where task_assignment_id_322 is not null do nothing;
      if found then v_count := v_count + 1; end if;

    elsif v_key.source = 'legacy' and v_key.event_id is not null and v_key.assignment_id is null then
      select e.* into v_event from public.calf_events e
      join public.calves c on c.id = e.calf_id and c.farm_id = e.farm_id
      where e.farm_id = p_farm_id and e.id = v_key.event_id and e.kind = 'task'
        and e.task_assignment_id_322 is null and c.status = 'active' and c.archived_at is null
      for update of e for share of c;
      if not found or coalesce(v_event.due_date, v_event.event_date) <> v_key.due_date then
        raise exception 'Diese Aufgabe ist nicht mehr verfügbar.' using errcode = '22023';
      end if;
      if v_event.task_status = 'done' then continue; end if;
      if v_event.task_ended_at_322 is not null then continue; end if;
      if p_skip then
        update public.calf_events set task_ended_at_322=statement_timestamp(),task_ended_by_322=v_actor where id=v_event.id and farm_id=p_farm_id;
        insert into public.task_skips_3819(farm_id,source,target,due_on,run,actor) values(p_farm_id,'legacy',v_event.id,v_key.due_date,coalesce(v_key.occurrence,1),v_actor);
        v_count:=v_count+1; continue;
      end if;
      perform public.complete_farm_task_320(p_farm_id, v_event.id);
      if not exists (
        select 1 from public.calf_events e where e.id = v_event.id and e.farm_id = p_farm_id and e.task_status = 'done'
      ) then
        raise exception 'Die Durchführung der bisherigen Aufgabe konnte nicht bestätigt werden.';
      end if;
      v_count := v_count + 1;

    elsif v_key.source = 'followup' and v_key.event_id is not null and v_key.assignment_id is null then
      select f.* into v_followup from public.calf_followups f
      join public.calves c on c.id = f.calf_id and c.farm_id = f.farm_id
      where f.farm_id = p_farm_id and f.id = v_key.event_id and c.status = 'active' and c.archived_at is null
      for update of f for share of c;
      if not found or v_followup.due_on <> v_key.due_date or v_followup.status not in ('done','open') then
        raise exception 'Diese Nachkontrolle ist nicht mehr offen.' using errcode = '22023';
      end if;
      if v_followup.status = 'done' then continue; end if;
      if p_skip then
        insert into public.task_skips_3819(farm_id,source,target,due_on,run,actor) values(p_farm_id,'followup',v_followup.id,v_key.due_date,1,v_actor) on conflict do nothing;
      end if;
      update public.calf_followups f set status = case when p_skip then 'cancelled' else 'done' end where f.id = v_followup.id and f.farm_id = p_farm_id;
      v_count := v_count + 1;

    else
      raise exception 'Diese Aufgabe kann hier nicht abgehakt werden.' using errcode = '22023';
    end if;
  end loop;
  return v_count;
end;
$$;
create or replace function public.complete_farm_tasks_322(p_farm_id uuid,p_tasks jsonb) returns integer language sql security definer set search_path='' as $$select public.resolve_tasks_3819(p_farm_id,p_tasks,false)$$;
create or replace function public.resolve_work_3819(p_farm_id uuid,p_order_id uuid,p_due_date date,p_occurrence integer,p_skip boolean) returns integer language plpgsql security definer set search_path='' as $$
declare a public.farm_work_orders_340%rowtype; n integer;
begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 select * into a from public.farm_work_orders_340 where farm_id=p_farm_id and id=p_order_id for update;
 if not found then raise exception 'Aufgabe nicht vorhanden'; end if;
 if exists(select 1 from public.farm_work_done_340 where farm_id=p_farm_id and order_id=p_order_id and due_date=p_due_date and occurrence=p_occurrence) then return 0; end if;
 if a.ended_at is not null or p_due_date is null or p_occurrence is null or p_due_date<a.starts_on or p_skip is null or (p_skip and p_due_date<=(now() at time zone 'Europe/Berlin')::date) or (a.ends_on is not null and p_due_date>a.ends_on) or p_occurrence not between 1 and a.times_per_day then raise exception 'Ungültige Durchführung'; end if;
 if exists(select from public.task_skips_3819 x where x.farm_id=p_farm_id and x.source='farm' and x.target=a.id and x.due_on=p_due_date and x.run=p_occurrence) then return 0; end if;
 if p_skip then
  insert into public.task_skips_3819(farm_id,source,target,due_on,run,actor) values(p_farm_id,'farm',a.id,p_due_date,p_occurrence,auth.uid());
  return 1;
 end if;
 insert into public.farm_work_done_340(farm_id,order_id,due_date,occurrence,completed_by) values(p_farm_id,p_order_id,p_due_date,p_occurrence,auth.uid()) on conflict do nothing; get diagnostics n=row_count; return n;
end $$;
create or replace function public.complete_farm_work_340(p_farm_id uuid,p_order_id uuid,p_due_date date,p_occurrence integer) returns integer language sql security definer set search_path='' as $$select public.resolve_work_3819(p_farm_id,p_order_id,p_due_date,p_occurrence,false)$$;
create or replace function public.resolve_vaccine_3819(
 p_farm uuid, p_calf uuid, p_event uuid, p_due date, p_title text,p_skip boolean
) returns integer language plpgsql security invoker set search_path = '' as $$
declare affected integer;
begin
 if auth.uid() is null or p_skip is null or (p_skip and p_due <= (statement_timestamp() at time zone 'Europe/Berlin')::date) then
   return 0;
 end if;
 update public.calf_vaccinations v
 set next_due_on = null, reminder_history = v.reminder_history ||
   jsonb_build_array(jsonb_build_object('due',p_due,case when p_skip then 'skipped_at' else 'done_at' end,statement_timestamp(),case when p_skip then 'skipped_by' else 'done_by' end,auth.uid(),'title',p_title))
 where v.farm_id=p_farm and v.calf_id=p_calf and v.id=p_event and v.next_due_on=p_due
 and ('Folgeimpfung: ' || v.vaccine_name)=p_title
 and exists (select 1 from public.calves c where c.id=p_calf and c.farm_id=p_farm and c.status='active' and c.archived_at is null)
 and not exists (select 1 from public.calf_vaccinations l where l.farm_id=p_farm and l.calf_id=p_calf
   and l.administered_on>v.administered_on and (l.medicine_id=v.medicine_id or lower(btrim(l.vaccine_name))=lower(btrim(v.vaccine_name))));
 get diagnostics affected = row_count;
 return affected;
end $$;
revoke all on function public.resolve_tasks_3819(uuid,jsonb,boolean) from public,anon;
grant execute on function public.resolve_tasks_3819(uuid,jsonb,boolean) to authenticated;
revoke all on function public.resolve_work_3819(uuid,uuid,date,integer,boolean) from public,anon;
grant execute on function public.resolve_work_3819(uuid,uuid,date,integer,boolean) to authenticated;
revoke all on function public.resolve_vaccine_3819(uuid,uuid,uuid,date,text,boolean) from public,anon;
grant execute on function public.resolve_vaccine_3819(uuid,uuid,uuid,date,text,boolean) to authenticated;
commit;
