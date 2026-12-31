-- 3.8.24 · ab 3.8.23. Bestehende Termine und historische Vorlagen erhalten.
begin;
-- Keine neuen Vorlagenserien beim Anlegen eines Kalbes starten.
drop trigger if exists start_routines_3811 on public.calves;
do $$
declare t text;
begin
 foreach t in array array['farm_boxes','farm_growth_settings','farm_mat_settings','farm_milk_curves'] loop
  execute format('drop policy if exists team_insert_3824 on public.%I',t);
  execute format('drop policy if exists team_update_3824 on public.%I',t);
  execute format('create policy team_insert_3824 on public.%I for insert to authenticated with check(public.is_farm_member(farm_id))',t);
  execute format('create policy team_update_3824 on public.%I for update to authenticated using(public.is_farm_member(farm_id)) with check(public.is_farm_member(farm_id))',t);
 end loop;
end $$;
grant select,insert,update on public.farm_boxes to authenticated;
create or replace function public.reorder_farm_boxes_343(p_farm_id uuid,p_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(public.is_farm_member(p_farm_id),false) then raise exception 'Keine Berechtigung'; end if;
 perform 1 from public.farms where id=p_farm_id for update;
 if cardinality(p_ids) is distinct from (select count(*)::integer from public.farm_boxes where farm_id=p_farm_id and archived_at is null) or cardinality(p_ids) is distinct from (select count(distinct id)::integer from unnest(p_ids) as u(id)) or exists(select 1 from unnest(p_ids) as u(id) where not exists(select 1 from public.farm_boxes b where b.id=u.id and b.farm_id=p_farm_id and b.archived_at is null)) then raise exception 'Boxenliste hat sich geändert. Bitte aktualisieren.'; end if;
 update public.farm_boxes b set sort_order=u.pos::integer from unnest(p_ids) with ordinality as u(id,pos) where b.id=u.id and b.farm_id=p_farm_id;
end $$;
create or replace function public.archive_farm_box_343(p_farm_id uuid,p_box_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(public.is_farm_member(p_farm_id),false) then raise exception 'Keine Berechtigung'; end if;
 perform 1 from public.farm_boxes where farm_id=p_farm_id and id=p_box_id and archived_at is null for update;
 if not found then raise exception 'Box nicht gefunden'; end if;
 if exists(select 1 from public.calves where farm_id=p_farm_id and box_id=p_box_id and status='active') then raise exception 'Bitte zuerst alle aktiven Kälber umstallen'; end if;
 update public.farm_boxes set archived_at=now() where farm_id=p_farm_id and id=p_box_id;
end $$;
create table if not exists public.task_bookings_3824(
 farm_id uuid references public.farms(id) on delete cascade, request_id uuid, actor uuid not null,
 box_id uuid, payload jsonb not null, primary key(farm_id,request_id));
alter table public.task_bookings_3824 enable row level security;
revoke all on public.task_bookings_3824 from public,anon,authenticated;

create or replace function public.book_3824(p_farm uuid,p_request uuid,p_data jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare
 k text:=p_data->>'kind'; title text:=btrim(p_data->>'name'); memo text:=nullif(btrim(p_data->>'note'),'');
 disease text:=nullif(btrim(p_data->>'illness'),''); start_day date:=(p_data->>'day')::date;
 days integer:=(p_data->>'days')::int; runs integer:=(p_data->>'runs')::int;
 box uuid:=(p_data->>'box')::uuid; animal uuid; ids uuid[]; place text; n int; snapshot uuid;
 dose numeric; unit text; today_de date:=(now() at time zone 'Europe/Berlin')::date;
begin
 if auth.uid() is null or public.is_farm_member(p_farm) is not true then raise insufficient_privilege; end if;
 if coalesce(k,'') not in ('farm','box','task','check','treatment','vaccine') or p_request is null
 or coalesce(length(title),0) not between 1 and 100 or length(memo)>1000 or length(disease)>80
 or coalesce(days,0) not between 1 and 90 or coalesce(runs,0) not between 1 and 6
 or start_day is null or start_day not between today_de-3660 and today_de+3660
 or jsonb_typeof(p_data->'ids') is distinct from 'array' then raise exception 'Bitte Eingaben prüfen.'; end if;
 insert into public.task_bookings_3824 values(p_farm,p_request,auth.uid(),box,p_data) on conflict do nothing;
 if not found then
  if exists(select from public.task_bookings_3824 where farm_id=p_farm and request_id=p_request and actor=auth.uid() and payload=p_data) then return true;end if;
  raise exception 'Buchung bereits verwendet. Bitte Aufgaben prüfen.';
 end if;
 if box is not null then
  select name into place from public.farm_boxes where id=box and farm_id=p_farm and archived_at is null for share;
  if not found then raise exception 'Box nicht mehr verfügbar.';end if;
 end if;
 if k in ('farm','box') then
  if (k='box')<>(box is not null) or disease is not null then raise exception 'Zuordnung prüfen';end if;
  if k='box' then title:=left(place,50)||' · '||title;end if;
  perform public.create_farm_work_340(p_farm,null,title,days*runs>1,runs,start_day,start_day+days-1,memo,p_request);
  return true;
 end if;
 ids:=array(select value::uuid from jsonb_array_elements_text(p_data->'ids'));
 if cardinality(ids) not between 1 and 100 then raise exception 'Bitte 1 bis 100 Kälber wählen.';end if;
 perform id from public.calves where farm_id=p_farm and status='active' and archived_at is null and id=any(ids)
  and (box is null or box_id=box) order by id for share;
 get diagnostics n=row_count;
 if n<>cardinality(ids) then raise exception 'Belegung geändert. Bitte neu öffnen.';end if;
 if disease is not null then
  insert into public.calf_health_cases(farm_id,calf_id,onset_date,diagnosis,status,notes)
  select p_farm,c,today_de,disease,'open',concat_ws(E'\n',title,memo) from unnest(ids) c;
 end if;
 if k in ('task','check') then
  if k='check' then title:='Nachkontrolle · '||title;end if;
  perform public.create_farm_tasks_322(p_farm,ids,null,title,days*runs>1,runs,start_day,start_day+days-1,memo,p_request);
 else
  dose:=(p_data->>'dose')::numeric;unit:=p_data->>'unit';
  if dose is null or dose<=0 or dose>100000 or coalesce(unit,'') not in ('ml','mg','g','Stück','I.E.') then raise exception 'Menge und Einheit prüfen'; end if;
  if k='vaccine' then title:='Impfung · '||title; end if;
  insert into public.farm_treatment_templates_320(farm_id,name,days,times_per_day,notes,is_halocur,dose_359,unit_359,archived_359)
  values(p_farm,title||' · '||dose||' '||unit,days,runs,concat_ws(E'\n',memo,'Geplante Menge je Anwendung: '||dose||' '||unit),false,dose,unit,true) returning id into snapshot;
  foreach animal in array ids loop
   if coalesce(public.schedule_treatment_320(p_farm,animal,snapshot,start_day),0)<1 then raise exception 'Planung fehlgeschlagen';end if;
  end loop;
 end if;
 return true;
end $$;
revoke all on function public.book_3824(uuid,uuid,jsonb) from public,anon;
grant execute on function public.book_3824(uuid,uuid,jsonb) to authenticated;

-- Keep individual plan IDs intact. Only the archived per-call snapshot
-- produced by schedule_treatment_359 identifies a shared booking.
create or replace function public.list_farm_tasks_3818(p_farm_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not coalesce(public.is_farm_member(p_farm_id),false) then
  raise exception 'Kein Zugriff' using errcode='42501';
 end if;
 result:=public.list_farm_tasks_340(p_farm_id);
 return jsonb_set(result,'{rows}',coalesce((
  select jsonb_agg(case when q.box_id is not null then r.item || jsonb_build_object('box_id',q.box_id,'name',case when b.archived_at is null and b.id is not null then left(b.name,50)||' · '||(q.payload->>'name') else r.item->>'name' end)
    when t.id is null then r.item else
    r.item || jsonb_build_object('treatment_batch',t.id) end order by r.ord)
  from jsonb_array_elements(result->'rows') with ordinality r(item,ord)
  left join public.farm_work_orders_340 w on w.farm_id=p_farm_id and r.item->>'source'='farm' and w.id=nullif(r.item->>'assignment_id','')::uuid
  left join public.task_bookings_3824 q on q.farm_id=p_farm_id and q.request_id=w.request_id and q.payload->>'kind'='box'
  left join public.farm_boxes b on b.farm_id=p_farm_id and b.id=q.box_id
  left join public.calf_treatment_plans_320 p on p.farm_id=p_farm_id
    and r.item->>'source'='legacy' and r.item->>'is_treatment'='true'
    and p.id::text=r.item->>'group_id' and p.calf_id::text=r.item->>'calf_id'
  left join public.farm_treatment_templates_320 t on t.id=p.template_id
    and t.farm_id=p_farm_id and t.archived_359 and t.dose_359 is not null
    and t.notes like '%Geplante Menge je Anwendung: %'
 ),'[]'::jsonb));
end $$;
revoke all on function public.list_farm_tasks_3818(uuid) from public,anon;
grant execute on function public.list_farm_tasks_3818(uuid) to authenticated;
commit;

