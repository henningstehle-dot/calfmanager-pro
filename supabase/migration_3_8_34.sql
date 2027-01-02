begin;
create table if not exists public.team_notes_3834(
 id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
 author_id uuid not null default auth.uid(), author text not null default coalesce(nullif(auth.jwt()->'user_metadata'->>'full_name',''),nullif(auth.jwt()->'user_metadata'->>'first_name',''),split_part(auth.jwt()->>'email','@',1),'Team'),
 created_at timestamptz not null default now(), title text not null default '' check(length(title)<=100),
 body text not null check(length(btrim(body)) between 1 and 4000), pinned boolean not null default false);
create index if not exists team_notes_order34 on public.team_notes_3834(farm_id,pinned desc,created_at desc);
alter table public.team_notes_3834 enable row level security;
revoke all on public.team_notes_3834 from public,anon,authenticated;
grant select,delete,insert(farm_id,title,body,pinned),update(title,body,pinned) on public.team_notes_3834 to authenticated;
drop policy if exists team34 on public.team_notes_3834;
create policy team34 on public.team_notes_3834 to authenticated using(public.is_farm_member(farm_id)) with check(public.is_farm_member(farm_id));
create table if not exists public.vet_visits_3834(
 id uuid primary key default gen_random_uuid(),farm_id uuid not null references public.farms(id) on delete cascade,
 calf_id uuid not null,foreign key (calf_id,farm_id) references public.calves(id,farm_id) on delete cascade, author_id uuid not null default auth.uid(),
 created_at timestamptz not null default now(), day date not null, diagnosis text not null default '' check(length(diagnosis)<=300),
 meds jsonb not null check(jsonb_typeof(meds)='array' and jsonb_array_length(meds)>0));
create index if not exists vet_order34 on public.vet_visits_3834(farm_id,calf_id,day desc);
alter table public.vet_visits_3834 enable row level security;
revoke all on public.vet_visits_3834 from public,anon,authenticated;
grant select,insert(farm_id,calf_id,day,diagnosis,meds) on public.vet_visits_3834 to authenticated;
drop policy if exists vet34 on public.vet_visits_3834;
create policy vet34 on public.vet_visits_3834 to authenticated using(public.is_farm_member(farm_id)) with check(public.is_farm_member(farm_id) and exists(select from public.calves c where c.id=vet_visits_3834.calf_id and c.farm_id=vet_visits_3834.farm_id and c.status='active' and c.archived_at is null and vet_visits_3834.day between c.birth_date and (now() at time zone 'Europe/Berlin')::date));
create or replace function public.validate_visit_3834() returns trigger language plpgsql set search_path='' as $$
declare m jsonb;
begin
 for m in select value from jsonb_array_elements(new.meds) loop
 if jsonb_typeof(m->'name') is distinct from 'string' or length(btrim(m->>'name')) not between 1 and 100
 or jsonb_typeof(m->'dose') is distinct from 'number' or (m->>'dose')::numeric<=0
 or coalesce(m->>'unit','') not in ('ml','mg','g','Stück','I.E.') then raise exception 'Medikament, Menge und Einheit prüfen'; end if;
 end loop;
 return new;
end $$;
revoke all on function public.validate_visit_3834() from public,anon,authenticated;
drop trigger if exists validate34 on public.vet_visits_3834;
create trigger validate34 before insert on public.vet_visits_3834 for each row execute function public.validate_visit_3834();
commit;
