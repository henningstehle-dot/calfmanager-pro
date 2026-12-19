-- CalfManager Pro 3.5.16 · als postgres im SQL Editor
begin;
create schema if not exists cm_safe16;
revoke all on schema cm_safe16 from public,anon,authenticated,service_role;
create table if not exists cm_safe16.copies(
 day date primary key, made timestamptz not null, payload jsonb not null, sizes jsonb not null,
 missing text[] not null, tested timestamptz);
create table if not exists cm_safe16.monitor(
 id int primary key check(id=1), checked timestamptz, alerts text[]);
alter table cm_safe16.copies enable row level security;
alter table cm_safe16.monitor enable row level security;
revoke all on all tables in schema cm_safe16 from public,anon,authenticated,service_role;

create or replace function cm_safe16.capture() returns void language plpgsql security invoker set search_path='' as $$
declare
 names text[]:=array['farms','farm_members','farm_boxes','calves','calf_events','calf_box_moves','calf_feeding_rounds','calf_followups','calf_health_cases','calf_treatments','calf_vaccinations','calf_task_assignments_322','farm_growth_settings','farm_mat_settings','farm_medicines','farm_milk_curves','farm_task_templates_322','farm_work_done_340','farm_work_orders_340','farm_treatment_settings_320','farm_treatment_templates_320','treatment_archive_353'];
 t text; q text:=''; absent text[]:='{}'; doc jsonb; counts jsonb;
 d date:=(now() at time zone 'UTC')::date;
begin
 if not pg_try_advisory_xact_lock(3516001) then return;end if;
 delete from cm_safe16.copies where day<d-6;
 if exists(select from cm_safe16.copies where day=d) then return;end if;
 foreach t in array names loop
 if not exists(select from pg_class where oid=to_regclass('public.'||t) and relkind in ('r','p')) then
  if t in ('farms','farm_members','calves','calf_events') then raise exception 'Kerntabelle fehlt: %',t;end if;
  absent:=array_append(absent,t);continue;
 end if;
 q:=q||case when q='' then '' else ',' end||format('%L,(select coalesce(jsonb_agg(to_jsonb(r)),''[]''::jsonb) from public.%I r)',t,t);
 end loop;
 -- Eine Abfrage für einen gemeinsamen Datenstand aller Tabellen.
 execute 'select jsonb_build_object('||q||')' into doc;
 if pg_column_size(doc)>12582912 then raise exception 'Sicherungsgrenze 12 MiB erreicht';end if;
 select jsonb_object_agg(key,jsonb_array_length(value)) into counts from jsonb_each(doc);
 insert into cm_safe16.copies values(d,now(),doc,counts,absent,null);
end $$;

create or replace function cm_safe16.watch() returns void language plpgsql security invoker set search_path='' as $$
declare a text[]:='{}'; b cm_safe16.copies;
begin
 delete from cm_safe16.copies where day<(now() at time zone 'UTC')::date-6;
 select * into b from cm_safe16.copies order by day desc limit 1;
 if b.made is null or b.made<now()-interval '26 hours' then a:=array_append(a,'Tagessicherung fehlt oder ist überfällig.');end if;
 if not exists(select from public.cm_mail_state_3514 where configured and heartbeat>now()-interval '10 minutes') then a:=array_append(a,'Registrierungsversand prüfen.');end if;
 if not exists(select from pg_db_role_setting s,unnest(s.setconfig) cfg where s.setrole='authenticator'::regrole and cfg='pgrst.db_pre_request=public.cm_guard_3511') then a:=array_append(a,'Konfiguration des Zugriffsschutzes prüfen.');end if;
 if exists(select from pg_class c where relnamespace='public'::regnamespace and relname in ('farms','farm_members','calves','calf_events') and not relrowsecurity) then a:=array_append(a,'Zeilenschutz der Kerntabellen prüfen.');end if;
 if not exists(select from cron.job where jobname='cm-copy-3516' and active) then a:=array_append(a,'Zeitplan der Sicherung inaktiv.');end if;
 insert into cm_safe16.monitor values(1,now(),a) on conflict(id) do update set checked=excluded.checked,alerts=excluded.alerts;
end $$;

create or replace function public.cm_safe_status_3516() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 return (select jsonb_build_object('checked',checked,'alerts',alerts,'copies',coalesce((
 select jsonb_agg(jsonb_build_object('day',day,'made',made,'tested',tested,'missing',missing,'sizes',sizes) order by day desc) from cm_safe16.copies),'[]'::jsonb)) from cm_safe16.monitor where id=1);
end $$;

-- Wiederherstellung in neuem, privatem Schema. Dauerhaft nur über SQL Editor.
create or replace function cm_safe16.restore_copy(p_day date,p_keep boolean) returns void language plpgsql security invoker set search_path='' as $$
declare b cm_safe16.copies; t text; n bigint; dest text:='cm_restore_'||to_char(p_day,'YYYYMMDD'); bad boolean;
begin
 select * into strict b from cm_safe16.copies where day=p_day;
 execute format('create schema %I',dest);
 execute format('revoke all on schema %I from public,anon,authenticated,service_role',dest);
 for t in select jsonb_object_keys(b.payload) loop
  execute format('create table %I.%I as select * from jsonb_populate_recordset(null::public.%I,$1)',dest,t,t) using b.payload->t;
  get diagnostics n=row_count;
  if n<>(b.sizes->>t)::bigint then raise exception 'Anzahl abweichend: %',t;end if;
  execute format('select exists(select from %I.%I r where not (to_jsonb(r) ?& array(select jsonb_object_keys($1->0))))',dest,t) into bad using b.payload->t;
  if bad then raise exception 'Spalten fehlen: %',t;end if;
  execute format('alter table %I.%I enable row level security',dest,t);
  execute format('revoke all on table %I.%I from public,anon,authenticated,service_role',dest,t);
 end loop;
 execute format('select exists(select from %1$I.calves c left join %1$I.farms f on f.id=c.farm_id where f.id is null) or exists(select from %1$I.calf_events e left join %1$I.calves c on c.id=e.calf_id and c.farm_id=e.farm_id where e.calf_id is not null and c.id is null)',dest) into bad;
 if bad then raise exception 'Verknüpfungen prüfen';end if;
 if not p_keep then
  for t in select jsonb_object_keys(b.payload) loop execute format('drop table %I.%I',dest,t);end loop;
  execute format('drop schema %I',dest);
 end if;
 update cm_safe16.copies set tested=now() where day=p_day;
end $$;
create or replace function public.cm_trial_3516(p_day date) returns void language plpgsql security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if not pg_try_advisory_xact_lock(3516002) then raise exception 'Prüfung läuft';end if;
 perform cm_safe16.restore_copy(p_day,false);
end $$;
revoke all on all functions in schema cm_safe16 from public,anon,authenticated,service_role;
revoke all on function public.cm_safe_status_3516(),public.cm_trial_3516(date) from public,anon,authenticated;
grant execute on function public.cm_safe_status_3516(),public.cm_trial_3516(date) to authenticated;
select cron.schedule('cm-copy-3516','17 2 * * *','select cm_safe16.capture()');
select cron.schedule('cm-watch-3516','*/15 * * * *','select cm_safe16.watch()');
select cm_safe16.capture();
select cm_safe16.watch();
notify pgrst,'reload schema';
commit;
