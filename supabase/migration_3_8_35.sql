begin;
alter table public.vet_visits_3834 add column if not exists review_on date;
grant insert(review_on) on public.vet_visits_3834 to authenticated;

create or replace function public.visit_schedule_3835() returns trigger
language plpgsql security definer set search_path='' as $$
declare m jsonb; born date;
begin
 select birth_date into strict born from public.calves where id=new.calf_id and farm_id=new.farm_id;
 for m in select value from jsonb_array_elements(new.meds) loop
  -- Older clients may still submit a visit without a schedule.
  if m ?| array['start','days','runs'] then
   if coalesce(m->>'start','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    or (m->>'start')::date < born
    or jsonb_typeof(m->'days') is distinct from 'number'
    or jsonb_typeof(m->'runs') is distinct from 'number'
    or (m->>'days') !~ '^([1-9]|[1-8][0-9]|90)$'
    or (m->>'runs') !~ '^[1-6]$'
   then raise exception 'Beginn, Dauer und Gaben prüfen'; end if;
  end if;
 end loop;
 if new.review_on is not null then
  if new.review_on < (now() at time zone 'Europe/Berlin')::date or not public.is_farm_member(new.farm_id)
  then raise exception 'Kontrolltermin oder Betrieb prüfen'; end if;
  insert into public.calf_followups(farm_id,calf_id,due_on,title,notes)
  values(new.farm_id,new.calf_id,new.review_on,'Nachkontrolle Tierarztbehandlung',nullif(new.diagnosis,''));
 end if;
 return new;
end $$;
revoke all on function public.visit_schedule_3835() from public,anon,authenticated;
drop trigger if exists visit_schedule35 on public.vet_visits_3834;
create trigger visit_schedule35 after insert on public.vet_visits_3834
 for each row execute function public.visit_schedule_3835();
notify pgrst,'reload schema';
commit;
