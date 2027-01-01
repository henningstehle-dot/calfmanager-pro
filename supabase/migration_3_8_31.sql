begin;
create table if not exists public.routine_names_3831(
 farm_id uuid not null references public.farms(id) on delete cascade,
 name text not null check(length(name) between 1 and 36 and name=btrim(name) and lower(name)<>'halocur' and name !~ '[[:cntrl:]]'),
 primary key(farm_id,name));
create unique index if not exists routine_lower_3831 on public.routine_names_3831(farm_id,lower(name));
alter table public.routine_names_3831 enable row level security;
revoke all on public.routine_names_3831 from public,anon,authenticated;
grant select,insert on public.routine_names_3831 to authenticated;
drop policy if exists routine_members_3831 on public.routine_names_3831;
create policy routine_members_3831 on public.routine_names_3831 to authenticated using(public.is_farm_member(farm_id)) with check(public.is_farm_member(farm_id));

-- RLS für das Kalb bleibt aktiv. Bei einer fehlerhaften Maßnahme wird die gesamte Anlage zurückgerollt.
create or replace function public.calf_routines_3831(p_calf jsonb,p_steps jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare c public.calves; new_id uuid; s jsonb; label text; seen text[]:='{}'; start_day date;
begin
 c:=jsonb_populate_record(null::public.calves,p_calf);
 if auth.uid() is null or public.is_farm_member(c.farm_id) is not true then raise insufficient_privilege;end if;
 if jsonb_typeof(p_steps) is distinct from 'array' or jsonb_array_length(p_steps)=0 then raise exception 'Maßnahmen fehlen';end if;
 insert into public.calves(farm_id,ear_tag,name,birth_date,birth_weight_kg,sex,breed,mother_reference,box_id,milk_curve_id,status,notes)
 values(c.farm_id,c.ear_tag,c.name,c.birth_date,c.birth_weight_kg,c.sex,c.breed,c.mother_reference,c.box_id,c.milk_curve_id,'active',c.notes)
 returning id into new_id;
 for s in select value from jsonb_array_elements(p_steps) loop
  label:=s->>'name'; start_day:=(s->>'day')::date;
  if label is null or label=any(seen) or (label<>'Halocur' and not exists(select from public.routine_names_3831 r where r.farm_id=c.farm_id and r.name=label)) then raise exception 'Maßnahme prüfen';end if;
  if start_day is null or start_day<c.birth_date or start_day<(statement_timestamp() at time zone 'Europe/Berlin')::date then raise exception 'Beginn prüfen';end if;
  seen:=array_append(seen,label);
  if public.book_3824(c.farm_id,gen_random_uuid(),jsonb_build_object('kind','treatment','ids',jsonb_build_array(new_id),
   'name','Routine · '||label,'day',start_day,'dose',s->>'dose','unit',s->>'unit','days',s->>'days','runs',s->>'runs')) is not true then raise exception 'Planung fehlgeschlagen';end if;
 end loop;
 return jsonb_build_object('id',new_id);
end $$;
revoke all on function public.calf_routines_3831(jsonb,jsonb) from public,anon;
grant execute on function public.calf_routines_3831(jsonb,jsonb) to authenticated;
commit;
