-- CalfManager Pro 3.8.21 · Katalog und Planvorlagen, ohne Auslösung von Aufgaben
begin;
create table if not exists public.health_catalog_3821(
 code text primary key, label text not null unique, position integer not null
);
create table if not exists public.health_plans_3821(
 farm_id uuid not null references public.farms(id) on delete cascade,
 code text not null, label text not null check(length(btrim(label)) between 1 and 80),
 steps jsonb not null check(jsonb_typeof(steps)='array'),
 revision integer not null default 1, changed_at timestamptz not null default now(),changed_by uuid not null,
 primary key(farm_id,code)
);
create unique index if not exists health_plans_name_3821 on public.health_plans_3821(farm_id,lower(label));
alter table public.health_catalog_3821 enable row level security;
alter table public.health_plans_3821 enable row level security;
revoke all on public.health_catalog_3821,public.health_plans_3821 from public,anon,authenticated;
insert into public.health_catalog_3821 values
 ('diarrhea','Kälberdurchfall',1),('navel','Nabelentzündung',2),('hernia','Nabelbruch',3),
 ('flu','Kälbergrippe',4),('pneumonia','Lungenentzündung',5),('cough','Husten / Nasenausfluss',6),
 ('crypto','Kryptosporidiose',7),('cocci','Kokzidiose',8),('breath','Atemnot bei Neugeborenen',9),
 ('rumen','Pansentrinken',10),('tendon','Sehnenstelzfuß',11),('birth','Missbildungen',12),('other','Sonstiges',13)
on conflict(code) do nothing;

create or replace function public.health_catalog_get_3821(p_farm_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_farm_member(p_farm_id) is not true then raise insufficient_privilege; end if;
 return (select jsonb_agg(jsonb_build_object('code',coalesce(c.code,p.code),'label',coalesce(c.label,p.label),
   'custom',c.code is null,'steps',coalesce(p.steps,'[]'::jsonb),'revision',coalesce(p.revision,0))
   order by c.position nulls last,p.label)
 from public.health_catalog_3821 c full join
 (select * from public.health_plans_3821 where farm_id=p_farm_id) p using(code));
end $$;

create or replace function public.health_plan_save_3821(p_farm_id uuid,p_code text,p_label text,p_revision integer,p_steps jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s jsonb; title text; key_name text; clean jsonb:='[]'; t uuid; days integer; runs integer; offset_days integer; result public.health_plans_3821;
begin
 if auth.uid() is null or public.is_farm_owner(p_farm_id) is not true then raise insufficient_privilege; end if;
 if p_revision is null or p_revision<0 or jsonb_typeof(p_steps) is distinct from 'array' then raise exception 'Ungültiger Plan'; end if;
 select label into title from public.health_catalog_3821 where code=p_code;
 key_name:=coalesce(p_code,'custom-'||gen_random_uuid()::text);
 if title is null then
  if p_code is not null and (left(p_code,7)<>'custom-' or p_revision=0) then raise exception 'Eintrag unbekannt'; end if;
  title:=btrim(regexp_replace(coalesce(p_label,''),'[[:space:]]+',' ','g'));
  if length(title) not between 1 and 80 then raise exception 'Bitte eine Bezeichnung eingeben'; end if;
  if exists(select from public.health_catalog_3821 where lower(label)=lower(title)) then raise exception 'Bezeichnung bereits vorhanden'; end if;
 end if;
 for s in select value from jsonb_array_elements(p_steps) loop
  if coalesce(s->>'kind','') not in ('task','check','treatment') or jsonb_typeof(s) is distinct from 'object' then raise exception 'Ungültige Maßnahme'; end if;
  days:=(s->>'days')::integer; runs:=(s->>'runs')::integer; offset_days:=(s->>'offset')::integer;
  if days is null or days not between 1 and 90 or runs is null or runs not between 1 and 6 or offset_days is null or offset_days not between 0 and 365 or length(s->>'note')>1000 then raise exception 'Eingaben der Maßnahme prüfen'; end if;
  t:=null;
  if s->>'kind'='treatment' then
   t:=(s->>'template')::uuid;
   perform 1 from public.farm_treatment_templates_320 where farm_id=p_farm_id and id=t and not archived_359 for share;
   if not found then raise exception 'Behandlungsvorlage nicht verfügbar'; end if;
  elsif length(btrim(coalesce(s->>'name',''))) not between 1 and 120 then raise exception 'Maßnahmenbezeichnung fehlt'; end if;
  clean:=clean||jsonb_build_array(jsonb_build_object('kind',s->>'kind','name',case when t is null then btrim(s->>'name') else '' end,
    'template',coalesce(t::text,''),'days',days,'runs',runs,'offset',offset_days,'note',btrim(coalesce(s->>'note',''))));
 end loop;
 if p_revision=0 then
  insert into public.health_plans_3821(farm_id,code,label,steps,changed_by)
   values(p_farm_id,key_name,title,clean,auth.uid()) on conflict(farm_id,code) do nothing returning * into result;
 else
  update public.health_plans_3821 set label=title,steps=clean,changed_at=clock_timestamp(),changed_by=auth.uid(),revision=revision+1
   where farm_id=p_farm_id and code=key_name and revision=p_revision returning * into result;
 end if;
 if result.code is null then raise exception 'Plan inzwischen geändert. Bitte neu öffnen.';end if;
 return to_jsonb(result)-'changed_by'-'farm_id';
exception when unique_violation then raise exception 'Bezeichnung bereits vorhanden';
end $$;
revoke all on function public.health_catalog_get_3821(uuid), public.health_plan_save_3821(uuid,text,text,integer,jsonb) from public,anon;
grant execute on function public.health_catalog_get_3821(uuid), public.health_plan_save_3821(uuid,text,text,integer,jsonb) to authenticated;
commit;
