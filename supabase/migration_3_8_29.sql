begin;
create table if not exists public.review_log_3829(
 farm_id uuid not null, calf_id uuid not null, source text not null, target uuid not null,
 due date not null, occurrence int not null, outcome text not null, next_day date,
 actor uuid not null, recorded_at timestamptz not null default now(),
 primary key(farm_id,source,target,due,occurrence));
alter table public.review_log_3829 enable row level security;
revoke all on public.review_log_3829 from public,anon,authenticated;

create or replace function public._pending_dose_3829(f uuid,c uuid) returns boolean
language sql volatile set search_path='' as $$
 select exists(select from public.calf_events where farm_id=f and calf_id=c and kind='task'
 and details like '[BEHANDLUNG:%' and task_ended_at_322 is null and coalesce(task_status::text,'open') not in ('done','cancelled','canceled','ended'))
$$;
revoke all on function public._pending_dose_3829(uuid,uuid) from public,anon,authenticated;

create or replace function public._dose_done_3829() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.kind='task' and new.details like '[BEHANDLUNG:%' and new.task_status='done' and old.task_status is distinct from new.task_status then
  perform 1 from public.calves where farm_id=new.farm_id and id=new.calf_id for update;
  if not public._pending_dose_3829(new.farm_id,new.calf_id)
   and exists(select from public.calf_followups where farm_id=new.farm_id and calf_id=new.calf_id and status='open')
   and (select count(*) from public.calf_health_cases where farm_id=new.farm_id and calf_id=new.calf_id and status in ('open','in_treatment'))<=1
   and not exists(select from public.calf_health_cases h where h.farm_id=new.farm_id and h.calf_id=new.calf_id and h.status in ('open','in_treatment')
    and not exists(select from public.calf_followups r where r.farm_id=h.farm_id and r.calf_id=h.calf_id and r.status='open' and r.health_case_id=h.id))
  then update public.calves set health_status='yellow' where farm_id=new.farm_id and id=new.calf_id and status='active' and health_status='red';end if;
 end if;
 return new;
end $$;
revoke all on function public._dose_done_3829() from public,anon,authenticated;
drop trigger if exists dose_done_3829 on public.calf_events;
create trigger dose_done_3829 after update of task_status on public.calf_events for each row execute function public._dose_done_3829();

create or replace function public.review_3829(p_farm uuid,p_items jsonb) returns integer
language plpgsql security definer set search_path='' as $$
declare
 j jsonb; c uuid; f uuid; cid uuid; d date; n date; result text; col text; src text; run int;
 today_de date:=(statement_timestamp() at time zone 'Europe/Berlin')::date;
 total int:=0; other_open boolean;
begin
 if auth.uid() is null or public.is_farm_member(p_farm) is not true then raise insufficient_privilege;end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items)=0 then raise exception 'Keine Kontrolle'; end if;
 for j in select value from jsonb_array_elements(p_items) order by value->>'calf_id',value->>'event_id' loop
  c:=(j->>'calf_id')::uuid; src:=j->>'source'; d:=(j->>'due_date')::date; run:=coalesce((j->>'occurrence')::int,1);
  result:=j->>'outcome'; n:=(j->>'next')::date; cid:=null;
  perform 1 from public.calves where farm_id=p_farm and id=c and status='active' and archived_at is null for update;
  if not found or d is null or coalesce(result,'') not in ('well','check','treat') then raise exception 'Kontrolle prüfen';end if;
  if src='followup' then
   f:=(j->>'event_id')::uuid;
   select health_case_id into cid from public.calf_followups where farm_id=p_farm and calf_id=c and id=f and status='open' and due_on=d for update;
   if not found then raise exception 'Kontrolle bereits bearbeitet oder geändert';end if;
  elsif src='assignment' then
   f:=(j->>'assignment_id')::uuid;
   perform 1 from public.calf_task_assignments_322 where farm_id=p_farm and calf_id=c and id=f and name like 'Nachkontrolle · %' and ended_at is null for update;
   if not found then raise exception 'Kontrolle nicht verfügbar';end if;
  else raise exception 'Keine Nachkontrolle';end if;
  if public.resolve_tasks_3819(p_farm,jsonb_build_array(j),false) is distinct from 1 then raise exception 'Kontrolle bereits erledigt';end if;
  if result='well' and cid is not null then
   update public.calf_health_cases set status='recovered',resolved_on=today_de where farm_id=p_farm and calf_id=c and id=cid and status in ('open','in_treatment');
  elsif result='check' then
   if n is null or n<=today_de then raise exception 'Bitte einen späteren Tag auswählen';end if;
   insert into public.calf_followups(farm_id,calf_id,health_case_id,due_on,title) values(p_farm,c,cid,n,'Weitere Kontrolle');
  elsif result='treat' then
   insert into public.calf_task_assignments_322(farm_id,calf_id,group_id,name,recurring,times_per_day,starts_on,ends_on,created_by)
   values(p_farm,c,gen_random_uuid(),'Weitere Behandlung festlegen',false,1,today_de,today_de,auth.uid());
  end if;
  select exists(select from public.calf_health_cases where farm_id=p_farm and calf_id=c and status in ('open','in_treatment') and id is distinct from cid) into other_open;
  col:=case when result='treat' or other_open or public._pending_dose_3829(p_farm,c) then 'red'
    when result='check' or exists(select from public.calf_followups where farm_id=p_farm and calf_id=c and status='open') then 'yellow' else 'green' end;
  update public.calves set health_status=col where farm_id=p_farm and id=c;
  insert into public.review_log_3829(farm_id,calf_id,source,target,due,occurrence,outcome,next_day,actor)
   values(p_farm,c,src,f,d,run,result,n,auth.uid());
  total:=total+1;
 end loop;
 return total;
end $$;
revoke all on function public.review_3829(uuid,jsonb) from public,anon;
grant execute on function public.review_3829(uuid,jsonb) to authenticated;
commit;
