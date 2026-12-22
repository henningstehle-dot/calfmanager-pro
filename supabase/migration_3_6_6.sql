-- 3.6.6 · Tagesübersicht. Kein Versand bis zur manuellen Freigabe.
begin;
do $$begin
 if to_regnamespace('cm361') is not null or to_regprocedure('public.cm_finance_365(jsonb)') is null then raise exception 'Stand 3.6.5 erforderlich';end if;
 if to_regclass('cm_safe16.alert17') is null or to_regclass('vault.decrypted_secrets') is null then raise exception 'Warnversand 3.5.17 prüfen';end if;
end$$;
create schema if not exists cm366;
revoke all on schema cm366 from public,anon,authenticated,service_role;
create table if not exists cm366.config(
 id int primary key check(id=1),enabled boolean not null default false,
 send_at time not null default '08:00' check(send_at<'24:00'),version uuid not null default gen_random_uuid(),
 checked timestamptz,last_test timestamptz);
insert into cm366.config(id) values(1) on conflict do nothing;
create table if not exists cm366.jobs(
 id uuid primary key default gen_random_uuid(),day date not null,test boolean not null,
 created timestamptz not null default now(),status text not null default 'ready',
 tries int not null default 0,due timestamptz default now(),ticket uuid unique,
 requested timestamptz,finished timestamptz,reason text);
create unique index if not exists cm366_one_day on cm366.jobs(day) where not test;
create table if not exists cm366.events(
 job uuid references cm366.jobs on delete cascade,attempt int,at timestamptz default now(),
 outcome text not null,primary key(job,attempt));
alter table cm366.config enable row level security;
alter table cm366.jobs enable row level security;
alter table cm366.events enable row level security;
revoke all on all tables in schema cm366 from public,anon,authenticated,service_role;

-- Nur Hinweise ohne Empfänger- oder Kontodaten. Keine Kunden-Mails aktiv.
create or replace view cm366.future_notices as
 select farm,case when trial_end>now() and trial_end<=now()+interval '24 hours' then 'trial1'
 when trial_end>now()+interval '144 hours' and trial_end<=now()+interval '168 hours' then 'trial7' end as kind,trial_end as event_at
 from cm364.contracts where started is null and trial_end>now() and trial_end<=now()+interval '168 hours' and (trial_end<=now()+interval '24 hours' or trial_end>now()+interval '144 hours')
 union all select farm,'payment',problem from cm364.contracts where problem is not null;
revoke all on cm366.future_notices from public,anon,authenticated,service_role;

create or replace function cm366.endpoint() returns text language sql stable set search_path='' as $$
 select rtrim(trim(decrypted_secret),'/') from vault.decrypted_secrets where name='cm_project_url'
 and rtrim(trim(decrypted_secret),'/') ~ '^https://[a-z0-9]{20}[.]supabase[.]co$' limit 1
$$;
create or replace function cm366.alerts() returns table(priority int,area text,description text) language sql stable
set search_path=pg_catalog,cm366 as $$
 select t.priority,coalesce(f.name,'System'),case when t.assigned is null then 'Offen' else 'In Bearbeitung' end||' · '||
 left(regexp_replace(t.message,'[[:cntrl:]]+',' ','g'),240)
 from cm362.tickets t left join public.farms f on f.id=t.farm where not t.automatic and t.closed is null
 union all select 3,'System',problem from (
 select unnest(alerts) as problem from cm_safe16.monitor where id=1
 union select unnest(problems) from cm_safe16.alert17 where id=1
 union select 'Systemprüfung überfällig.' where not exists(select from cm_safe16.monitor where id=1 and checked>now()-interval '45 minutes')) x
 union all select 3,f.name,'Zahlungsstörung seit '||to_char(c.problem at time zone 'Europe/Berlin','DD.MM.YYYY')
 from cm364.contracts c join public.farms f on f.id=c.farm where c.problem is not null
 union all select 2,case when source='books' then 'Buchhaltung' else 'Abrechnung' end,
 case when failed is not null then 'Abgleich fehlgeschlagen' else 'Daten älter als 24 Stunden' end
 from cm365.sources where failed is not null or success<now()-interval '24 hours'
 union all select 2,'Finanzen',count(*)::text||' ungeklärte Buchungen' from cm365.items where kind='unclear' having count(*)>0
$$;

create or replace function cm366.finish(nonce uuid,result text) returns boolean language plpgsql
set search_path=pg_catalog,cm366 as $$
declare j jobs%rowtype;
begin
 select * into j from jobs where ticket=nonce for update;
 if not found or result is null or result not in ('accepted','smtp','config','unknown','dispatch') or
 (result='dispatch' and j.status<>'requested') or (result<>'dispatch' and j.status<>'sending') then return false;end if;
 update events set outcome=result,at=now() where job=j.id and attempt=j.tries;
 update jobs set ticket=null,reason=case when result<>'accepted' then result end,
 status=case when result='accepted' then 'accepted' when result='unknown' then 'unknown'
 when j.tries>=3 then 'failed' else 'retry' end,
 due=case when result not in ('accepted','unknown') and j.tries<3 then now()+case when j.tries=1 then interval '5 minutes' else interval '15 minutes' end end,
 finished=case when result in ('accepted','unknown') or j.tries>=3 then now() end where id=j.id;
 return true;
end $$;

create or replace function cm366.tick() returns void language plpgsql set search_path=pg_catalog,cm366 as $$
declare c config%rowtype; local_ timestamp:=now() at time zone 'Europe/Berlin'; j jobs%rowtype; nonce uuid; url_ text;
begin
 if not pg_try_advisory_xact_lock(366001) then return;end if;
 update config set checked=now() where id=1 returning * into c;
 delete from jobs where day<local_::date-89;
 for j in select * from jobs where status in ('requested','sending') and requested<now()-interval '4 minutes' for update loop
  perform finish(j.ticket,case when j.status='sending' then 'unknown' else 'dispatch' end);
 end loop;
 if c.enabled and local_::time>=c.send_at then
  insert into jobs(day,test) values(local_::date,false) on conflict do nothing;
 end if;
 update jobs set status='expired',finished=now(),due=null where status in ('ready','retry') and
 ((not test and day<local_::date) or (test and created<now()-interval '1 hour'));
 for j in select * from jobs where status in ('ready','retry') and due<=now() and (test or (c.enabled and local_::time>=c.send_at)) order by created limit 2 for update loop
  nonce:=gen_random_uuid();
  update jobs set ticket=nonce,requested=now(),status='requested',tries=tries+1,due=null where id=j.id;
  insert into events(job,attempt,outcome) values(j.id,j.tries+1,'requested');
  begin
   url_:=endpoint();
   if url_ is null then raise exception 'Projektadresse fehlt';end if;
   perform net.http_post(url:=url_||'/functions/v1/notify-digest',headers:=jsonb_build_object('Content-Type','application/json','x-cm-ticket',nonce),body:='{}'::jsonb,timeout_milliseconds:=45000);
  exception when others then perform finish(nonce,'dispatch');end;
 end loop;
end$$;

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
 content_:='Tagesübersicht vom '||to_char(j.day,'DD.MM.YYYY')||E'\n\n'||content_||E'\n\nDetails und Bearbeitung im Administrator-Dashboard.';
 end if;
 return jsonb_build_object('id',j.id,'test',j.test,'text',content_);
end$$;
create or replace function public.cm_finish_366(p_ticket uuid,p_result text) returns boolean language sql security definer set search_path='' as $$
 select cm366.finish(p_ticket,p_result)
$$;
create or replace function public.cm_digest_366(p jsonb) returns jsonb language plpgsql security definer
set search_path=pg_catalog,cm366 as $$
declare c config%rowtype; op text:=p->>'op'; loc timestamp:=now() at time zone 'Europe/Berlin';
begin
 if auth.uid() is null or public.is_platform_admin() is not true or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if op='save' then
  if coalesce(p->>'time','')!~'^([01][0-9]|2[0-3]):[0-5][0-9]$' or (p->>'time')>'23:55' or jsonb_typeof(p->'enabled') is distinct from 'boolean' then raise exception 'CM366_INPUT';end if;
  update config set send_at=(p->>'time')::time,enabled=(p->>'enabled')::boolean,version=gen_random_uuid()
  where id=1 and version=(p->>'version')::uuid returning * into c;
  if not found then raise exception 'CM366_CONFLICT';end if;
  if not c.enabled then
   update jobs set ticket=null,status='paused',due=null where not test and status in ('ready','retry','requested');
  else
   update jobs set status='ready',due=now() where not test and status='paused' and day=loc::date and tries<3;
  end if;
  insert into cm362.log(actor,action,changes) values(auth.uid(),'Tagesübersicht geändert',jsonb_build_object('Aktiv',c.enabled,'Berlin',c.send_at));
 elsif op='test' then
  update config set last_test=now() where id=1 and (last_test is null or last_test<=now()-interval '10 minutes')
  and not exists(select from jobs where test and status in ('ready','retry','requested','sending'));
  if not found then raise exception 'CM366_WAIT';end if;
  insert into jobs(day,test) values(loc::date,true);
  insert into cm362.log(actor,action) values(auth.uid(),'Testmail Tagesübersicht angefordert');
 elsif op is distinct from 'read' then raise insufficient_privilege;end if;
 select * into c from config where id=1;
 return jsonb_build_object('enabled',c.enabled,'time',to_char(c.send_at,'HH24:MI'),'version',c.version,'checked',c.checked,
 'configured',endpoint() is not null,'testAfter',c.last_test+interval '10 minutes',
 'alerts',(select coalesce(jsonb_agg(to_jsonb(x) order by priority desc),'[]') from alerts() x where area in ('Buchhaltung','Abrechnung','Finanzen') or description like 'Zahlungsstörung seit %'),
 'jobs',(select coalesce(jsonb_agg(to_jsonb(x) order by created desc),'[]') from (
 select id,created,test,status,tries,due,finished,reason,
 (select jsonb_agg(jsonb_build_object('at',at,'outcome',outcome) order by attempt) from events where job=j.id) as history
 from jobs j order by created desc limit 60) x));
end$$;
revoke all on all functions in schema cm366 from public,anon,authenticated,service_role;
revoke all on function public.cm_claim_366(uuid),public.cm_finish_366(uuid,text),public.cm_digest_366(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.cm_claim_366(uuid),public.cm_finish_366(uuid,text) to service_role;
grant execute on function public.cm_digest_366(jsonb) to authenticated;
select cron.schedule('cm-digest-366','*/5 * * * *','select cm366.tick()');
commit;
