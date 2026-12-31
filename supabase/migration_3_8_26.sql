begin;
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
    -- Der erste künftige Tag bleibt auch für spätere Startdaten erhalten. Vergangene offene
    -- Durchführungen bleiben sichtbar und werden niemals fiktiv quittiert.
    select a.*, a.starts_on + series.day_offset as planned_date
    from assignments a
    cross join lateral generate_series(0, least(coalesce(a.ends_on, v_today), v_today) - a.starts_on)
      as series(day_offset)
    union all
    select a.*, greatest(a.starts_on, v_today + 1)
    from assignments a
    where a.ends_on is null or greatest(a.starts_on, v_today + 1) <= a.ends_on
    union all
    select a.*, v_today + n
    from assignments a cross join generate_series(2,13) days(n)
    where a.recurring and v_today+n>a.starts_on and (a.ends_on is null or v_today+n<=a.ends_on)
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
 union all select a.*,greatest(a.starts_on,d+1) from public.farm_work_orders_340 a where a.farm_id=p_farm_id and a.ended_at is null and (a.ends_on is null or greatest(a.starts_on,d+1)<=a.ends_on)
 union all select a.*,d+n from public.farm_work_orders_340 a cross join generate_series(2,13) days(n)
 where a.farm_id=p_farm_id and a.ended_at is null and a.recurring and d+n>a.starts_on and (a.ends_on is null or d+n<=a.ends_on)),
 items as (select a.id,a.name,a.notes,a.due,r.n as occurrence,a.times_per_day,a.recurring,null::timestamptz as completed_at,null::uuid as completed_by,case when a.due<d then 'overdue' when a.due=d then 'today' else 'planned' end as category,true as can_end from dates a cross join lateral generate_series(1,a.times_per_day) r(n) where not exists(select from public.task_skips_3819 x where x.farm_id=p_farm_id and x.source='farm' and x.target=a.id and x.due_on=a.due and x.run=r.n) and not exists(select 1 from public.farm_work_done_340 c where c.farm_id=p_farm_id and c.order_id=a.id and c.due_date=a.due and c.occurrence=r.n)
 union all select a.id,a.name,a.notes,c.due_date,c.occurrence,a.times_per_day,a.recurring,c.completed_at,c.completed_by,'completed',false from public.farm_work_done_340 c join public.farm_work_orders_340 a on a.farm_id=c.farm_id and a.id=c.order_id where c.farm_id=p_farm_id and (c.completed_at at time zone 'Europe/Berlin')::date=d)
 , ranked as (select *,row_number() over(partition by category order by due,id,occurrence) as rn from items where p_after_due is null or (due,id,occurrence)>(p_after_due,p_after_order,p_after_occurrence)), stats as (select coalesce(jsonb_object_agg(category,n),'{}'::jsonb) as counts from (select category,count(*) n from items group by category) c)
 select coalesce(jsonb_agg(jsonb_build_object('source','farm','assignment_id',id,'event_id',null,'group_id',null,'calf_id','','ear_tag','Betrieb','box_id',null,'name',name,'notes',notes,'due_date',due,'occurrence',occurrence,'times_per_day',times_per_day,'recurring',recurring,'treatment_day',null,'treatment_days',null,'completed_at',completed_at,'completed_on',(completed_at at time zone 'Europe/Berlin')::date,'completed_by',completed_by,'completed_by_name',public._task_actor_name_322(completed_by),'category',category,'is_treatment',false,'can_end',can_end) order by category,rn), '[]'::jsonb), (select stats.counts from stats), (select count(*) from items where category='completed' and due=d) into extra,counts,done_today from ranked where (p_category is null or category=p_category) and rn>p_offset and rn<=p_offset::bigint+200;
 return jsonb_set(base,'{rows}',(base->'rows')||extra)||jsonb_build_object('farmCounts',counts,'farmDoneToday',done_today);
end $$;
commit;
