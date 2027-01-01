begin;
create or replace function public.health_plan_save_3821(p_farm_id uuid,p_code text,p_label text,p_revision integer,p_steps jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s jsonb; title text; key_name text; clean jsonb:='[]'; t uuid; days integer; runs integer; offset_days integer; result public.health_plans_3821;
begin
 if auth.uid() is null or public.is_farm_member(p_farm_id) is not true then raise insufficient_privilege; end if;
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
  if coalesce(s->>'kind','') not in ('task','check','treatment','dose') or jsonb_typeof(s) is distinct from 'object' then raise exception 'Ungültige Maßnahme'; end if;
  days:=(s->>'days')::integer; runs:=(s->>'runs')::integer; offset_days:=(s->>'offset')::integer;
  if days is null or days not between 1 and 90 or runs is null or runs not between 1 and 6 or offset_days is null or offset_days not between 0 and 365 or length(s->>'note')>1000 then raise exception 'Eingaben der Maßnahme prüfen'; end if;
  t:=null;
  if s->>'kind'='treatment' then
   t:=(s->>'template')::uuid;
   perform 1 from public.farm_treatment_templates_320 where farm_id=p_farm_id and id=t and not archived_359 for share;
   if not found then raise exception 'Behandlungsvorlage nicht verfügbar'; end if;
  elsif length(btrim(coalesce(s->>'name',''))) not between 1 and 120 then raise exception 'Maßnahmenbezeichnung fehlt'; end if;
  if s->>'kind'='dose' and (length(btrim(s->>'name'))>48 or coalesce((s->>'dose')::numeric,0) not between 0.000001 and 100000 or coalesce(s->>'unit','') not in ('ml','mg','g','Stück','I.E.')) then raise exception 'Behandlungsangaben prüfen';end if;
  clean:=clean||jsonb_build_array(jsonb_build_object('kind',s->>'kind','name',case when t is null then btrim(s->>'name') else '' end,
    'dose',case when s->>'kind'='dose' then (s->>'dose')::numeric end,'unit',case when s->>'kind'='dose' then s->>'unit' end,'template',coalesce(t::text,''),'days',days,'runs',runs,'offset',offset_days,'note',btrim(coalesce(s->>'note',''))));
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
create or replace function public.report_illness_3828(p_farm_id uuid,p_calf_id uuid,p_code text,p_day date,p_revision integer,p_templates jsonb)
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
 if exists(select from public.calf_health_cases c where c.farm_id=p_farm_id and c.calf_id=p_calf_id and lower(btrim(c.diagnosis))=lower(plan->>'label') and c.status='open')
 or exists(select from public.health_reports_3822 h join public.calf_health_cases c on c.id=h.case_id and c.farm_id=h.farm_id where h.farm_id=p_farm_id and h.calf_id=p_calf_id and h.code=p_code and c.status='open')
 then raise exception 'Erkrankung bereits offen. Bitte im Profil prüfen.'; end if;
 update public.calves set health_status='red' where farm_id=p_farm_id and id=p_calf_id;
 if jsonb_array_length(plan->'steps')=0 then
  plan:=jsonb_set(plan,'{steps}',jsonb_build_array(jsonb_build_object('kind','task','name','Behandlung festlegen · '||(plan->>'label'),'days',1,'runs',1,'offset',0)));
 end if;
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
 if details<>'' then update public.calf_health_cases set notes=rtrim(details,E'\n') where id=cid and farm_id=p_farm_id; end if;
 insert into public.health_reports_3822 values(p_farm_id,p_calf_id,p_code,p_day,cid,auth.uid(),plan);
 return cid;
end $$;
revoke all on function public.report_illness_3828(uuid,uuid,text,date,integer,jsonb) from public,anon;
grant execute on function public.report_illness_3828(uuid,uuid,text,date,integer,jsonb) to authenticated;
commit;
