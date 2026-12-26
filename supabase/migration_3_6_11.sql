-- CalfManager Pro 3.6.11 · gemeinsame Fristen für Tagesmail und Dashboard
begin;
do $$begin
 if to_regprocedure('public.cm_care_3610(jsonb)') is null or to_regprocedure('public.cm_claim_366(uuid)') is null
 then raise exception 'Stand 3.6.10 erforderlich'; end if;
end$$;
create or replace view cm364.care_3611 as
  select f.id,f.name,v.seen,
   coalesce(v.seen<=now()-c.inactive*interval '24 hours',false) as idle,
   case when f.created_at<=now()-c.setup_days*interval '24 hours' then array_remove(array[
    case when nullif(trim(f.name),'') is null then 'Betriebsname' end,
    case when nullif(trim(f.street_address),'') is null then 'Straße' end,
    case when coalesce(trim(f.postal_code),'')!~'^[0-9]{5}$' then 'PLZ' end,
    case when nullif(trim(f.city),'') is null then 'Ort' end,
    case when not exists(select from public.farm_members m where m.farm_id=f.id and m.role='owner') then 'Inhaber' end
   ],null) else array[]::text[] end as missing,
   case when z.effective>now() and z.effective<=now()+c.warning*interval '24 hours' then z.effective end as trial,
   case when t.ends>now() and t.ends<=now()+c.warning*interval '24 hours' then t.ends end as contract_end,
   case when t.started is not null and t.renewal>now() and t.renewal<=now()+c.warning*interval '24 hours'
    and (t.ends is null or t.renewal<t.ends) then t.renewal end as renewal,
   z.effective as effective_trial,
   case when z.effective>now() and z.effective<=now()+interval '24 hours' then 'trial1'
    when z.effective>now()+interval '144 hours' and z.effective<=now()+interval '168 hours' then 'trial7' end as reminder,
   case when e.until_at>now() and e.until_at<=now()+c.warning*interval '24 hours' then e.until_at end as expiry,
   case when e.until_at>now() then e.kind end as kind,
   case when e.until_at>now() then e.until_at end as granted
  from public.farms f cross join cm364.care_config c left join cm364.last_visit v on v.farm=f.id left join cm364.contracts t on t.farm=f.id
  left join cm364.exceptions369 e on e.farm=f.id

  cross join lateral (select case when t.started is null and t.trial_end is not null then
   greatest(t.trial_end,case when e.kind='trial' and e.until_at>now() then e.until_at end) end as effective) z;
revoke all on cm364.care_3611 from public,anon,authenticated,service_role;

-- Nur Vorbereitung. Kein Versand an Kunden und kein zusätzlicher Zeitplan.
create or replace view cm366.future_notices as
 select id as farm,reminder as kind,effective_trial as event_at from cm364.care_3611 where reminder is not null
 union all select farm,'payment',problem from cm364.contracts where problem is not null;
revoke all on cm366.future_notices from public,anon,authenticated,service_role;

create or replace function public.cm_care_3610(p jsonb) returns jsonb language plpgsql
security definer set search_path=pg_catalog,cm364 as $$
declare c care_config%rowtype;prev care_config%rowtype; rows_ jsonb;
begin
 if auth.uid() is null or public.is_platform_admin() is not true or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if p->>'op'='save' then
  select * into prev from care_config where id=1 for update;
  if prev.version is distinct from (p->>'version')::uuid then raise exception 'Stand geändert. Einstellungen neu laden.';end if;
  update care_config set inactive=(p->>'inactive')::int, setup_days=(p->>'setup_days')::int,
   warning=(p->>'warning')::int,version=gen_random_uuid() where id=1 returning * into c;
  insert into cm362.log(actor,action,reason,changes) values(auth.uid(),'Betreuungsfristen geändert','Hinweise im Dashboard',
   jsonb_build_object('Inaktivität in Tagen',prev.inactive||' → '||c.inactive,'Einrichtung in Tagen',prev.setup_days||' → '||c.setup_days,
    'Vorlauf in Tagen',prev.warning||' → '||c.warning));
 elsif p->>'op'='read' then select * into c from care_config where id=1;
 else raise insufficient_privilege;end if;
 select coalesce(jsonb_agg(to_jsonb(r) order by r.name,r.id),'[]') into rows_ from cm364.care_3611 r;
 return jsonb_build_object('config',to_jsonb(c),'farms',rows_,'revision',3611,'checked',now());
end$$;

create or replace function cm366.care_text_3611() returns text
language sql stable set search_path=pg_catalog as $$
 select coalesce(string_agg(
 regexp_replace(coalesce(nullif(btrim(name),''),'Betrieb ohne Namen'),'[[:cntrl:]]+',' ','g')||' · '||
 concat_ws(' / ',
  case when cardinality(missing)>0 then 'Einrichtung offen ('||array_to_string(missing,', ')||')' end,
  case when idle then 'Letzter Besuch am '||to_char(seen at time zone 'Europe/Berlin','DD.MM.YYYY') end,
  case when trial is not null then 'Testende '||to_char(trial at time zone 'Europe/Berlin','DD.MM.YYYY HH24:MI') end,
  case when expiry is not null and (kind<>'trial' or expiry is distinct from trial)
    then (case when kind='trial' then 'Testverlängerung bis ' else 'Sonderfreigabe bis ' end)||to_char(expiry at time zone 'Europe/Berlin','DD.MM.YYYY HH24:MI') end,
  case when contract_end is not null then 'Vertragsende '||to_char(contract_end at time zone 'Europe/Berlin','DD.MM.YYYY HH24:MI') end,
  case when renewal is not null then 'Nächste Abrechnung '||to_char(renewal at time zone 'Europe/Berlin','DD.MM.YYYY HH24:MI') end),
 E'\n' order by least(trial,expiry,contract_end,renewal) nulls last,name,id),'Keine Betreuungshinweise im gewählten Zeitraum.')
 from cm364.care_3611 where cardinality(missing)>0 or idle or trial is not null or expiry is not null or contract_end is not null or renewal is not null
$$;
revoke all on function cm366.care_text_3611() from public,anon,authenticated,service_role;
create or replace function public.cm_claim_366(p_ticket uuid) returns jsonb language plpgsql security definer
set search_path=pg_catalog,cm366 as $$
declare j jobs%rowtype;content_ text;
begin
 update jobs set status='sending' where ticket=p_ticket and status='requested' and requested>now()-interval '90 seconds'
 and (test or (select enabled from config where id=1)) returning * into j;
 if not found then return null;end if;
 update events set outcome='sending' where job=j.id and attempt=j.tries;
 if j.test then content_:='Der Versand der täglichen Administratorübersicht funktioniert. Dies ist eine Testnachricht.';
 else
 select coalesce(string_agg(case when priority=3 then 'Kritisch' when priority=2 then 'Wichtig' else 'Normal' end||' · '||
 regexp_replace(area,'[[:cntrl:]]+',' ','g')||' · '||description,E'\n' order by priority desc,area,description),'Keine offenen Hinweise.')
 into content_ from alerts();
 content_:='Tagesübersicht vom '||to_char(j.day,'DD.MM.YYYY')||E'\n\n'||content_||E'\n\nBetriebsbetreuung · Ortszeit Berlin\n'||cm366.care_text_3611()||E'\n\nDetails und Bearbeitung im Administrator-Dashboard.';
 end if;
 return jsonb_build_object('id',j.id,'test',j.test,'text',content_);
end$$;

revoke all on function public.cm_claim_366(uuid) from public,anon,authenticated;
grant execute on function public.cm_claim_366(uuid) to service_role;
revoke all on function public.cm_care_3610(jsonb) from public,anon,service_role;
grant execute on function public.cm_care_3610(jsonb) to authenticated;
commit;
