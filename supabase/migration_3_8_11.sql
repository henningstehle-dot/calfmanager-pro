-- 3.8.11 · Nur neu angelegte aktive Kälber. NULL lässt die Vorlage manuell.
begin;
alter table public.farm_task_templates_322 add column if not exists auto_offset_3811 integer
  check (auto_offset_3811 between 0 and 365);
grant insert(auto_offset_3811), update(auto_offset_3811) on public.farm_task_templates_322 to authenticated;
create or replace function public.start_routines_3811() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  today_de date := (statement_timestamp() at time zone 'Europe/Berlin')::date;
begin
  if actor is null or public.is_farm_member(new.farm_id) is not true then
    return new;
  end if;
  insert into public.calf_task_assignments_322
    (farm_id,calf_id,group_id,template_id,name,notes,recurring,times_per_day,starts_on,ends_on,created_by)
  select new.farm_id,new.id,gen_random_uuid(),t.id,t.name,t.description,t.recurring,
    case when t.recurring then t.times_per_day else 1 end,
    today_de + t.auto_offset_3811,
    case when not t.recurring then today_de + t.auto_offset_3811
         when t.duration_days is not null then today_de + t.auto_offset_3811 + (t.duration_days - 1) end,actor
  from public.farm_task_templates_322 t
  where t.farm_id=new.farm_id and t.active and t.auto_offset_3811 is not null;
  return new;
end;
$$;
revoke all on function public.start_routines_3811() from public, anon, authenticated;
drop trigger if exists start_routines_3811 on public.calves;
create trigger start_routines_3811 after insert on public.calves
for each row when (new.status='active' and new.archived_at is null)
execute function public.start_routines_3811();
commit;
select exists(select 1 from pg_trigger where tgrelid='public.calves'::regclass
 and tgname='start_routines_3811' and tgenabled='O') as routinen_aktiv;
