-- 3.5.17 · erst notify-system bereitstellen, dann als postgres ausführen.
begin;
create table if not exists cm_safe16.space17(day date primary key, bytes bigint not null, copies bigint not null);
create table if not exists cm_safe16.alert17(
 id int primary key check(id=1), checked timestamptz, problems text[] not null default '{}',
 ticket uuid, claimed boolean not null default false, requested timestamptz, accepted timestamptz,
 attempts int not null default 0, ready boolean not null default false, test boolean not null default false);
alter table cm_safe16.space17 enable row level security;
alter table cm_safe16.alert17 enable row level security;
revoke all on cm_safe16.space17,cm_safe16.alert17 from public,anon,authenticated,service_role;
insert into cm_safe16.alert17(id) values(1) on conflict do nothing;

create or replace function cm_safe16.tick17() returns void language plpgsql security invoker set search_path='' as $$
declare
 a text[]; lastcheck timestamptz; endpoint text; valid boolean; r cm_safe16.alert17;
 d date:=(now() at time zone 'UTC')::date; nonce uuid; recent cm_safe16.copies;
begin
 if not pg_try_advisory_xact_lock(3517001) then return;end if;
 if not exists(select from cm_safe16.space17 where day=d) then
  insert into cm_safe16.space17 values(d,pg_database_size(current_database()),pg_total_relation_size('cm_safe16.copies'));
  delete from cm_safe16.space17 where day<d-29;
 end if;
 select alerts,checked into a,lastcheck from cm_safe16.monitor where id=1;
 a:=coalesce(a,'{}');
 if lastcheck is null or lastcheck<now()-interval '35 minutes' then a:=array_append(a,'Systemprüfung überfällig.');end if;
 select made,missing into recent.made,recent.missing from cm_safe16.copies order by day desc limit 1;
 if recent.made is null or recent.made<now()-interval '26 hours' then
 if not ('Tagessicherung fehlt oder ist überfällig.'=any(a)) then a:=array_append(a,'Tagessicherung fehlt oder ist überfällig.'); end if;
 end if;
 if cardinality(recent.missing)>0 then a:=array_append(a,'Die letzte Sicherung ist unvollständig.');end if;
 if exists(select from public.cm_inbox_3514 where failed and accepted is null and requested>now()-interval '24 hours') then
 a:=array_append(a,'Registrierungsmail fehlgeschlagen.');end if;
 select rtrim(trim(decrypted_secret),'/') into endpoint from vault.decrypted_secrets where name='cm_project_url';
 valid:=coalesce(endpoint ~ '^https://[a-z0-9]{20}[.]supabase[.]co$' and public.cm_recipient_3514() is not null,false);
 select * into r from cm_safe16.alert17 where id=1 for update;
 if r.problems is distinct from a then
  update cm_safe16.alert17 set problems=a,attempts=0,requested=null,ticket=null,accepted=null,claimed=false,test=false where id=1;
 end if;
 update cm_safe16.alert17 set checked=now(),ready=valid where id=1 returning * into r;
 if not valid or (not r.test and cardinality(a)=0) or r.accepted is not null or r.claimed or r.attempts>=3
 or r.requested>now()-interval '4 minutes' then return;end if;
 nonce:=gen_random_uuid();
 perform net.http_post(url:=endpoint||'/functions/v1/notify-system',
 headers:=jsonb_build_object('Content-Type','application/json','x-cm-ticket',nonce),
 body:='{}'::jsonb,timeout_milliseconds:=45000);
 update cm_safe16.alert17 set ticket=nonce,requested=now(),attempts=attempts+1 where id=1;
end $$;

create or replace function public.cm_claim_3517(p_ticket uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare address text:=public.cm_recipient_3514(); j jsonb;
begin
 if address is null then return null;end if;
 update cm_safe16.alert17 set claimed=true where id=1 and ticket=p_ticket and not claimed and accepted is null
 and requested>now()-interval '90 seconds'
 returning jsonb_build_object('recipient',address,'problems',problems,'test',test) into j;
 return j;
end $$;
create or replace function public.cm_finish_3517(p_ticket uuid,p_ok boolean) returns void language sql security definer set search_path='' as $$
 update cm_safe16.alert17 set accepted=case when p_ok then now() end,ticket=null,claimed=false
 where id=1 and claimed and ticket=p_ticket
$$;
create or replace function public.cm_test_3517() returns void language plpgsql security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 update cm_safe16.alert17 set test=true,attempts=0,requested=null,ticket=null,accepted=null,claimed=false
 where id=1 and ready and cardinality(problems)=0 and (requested is null or requested<now()-interval '10 minutes')
 and (not test or requested is not null);
 if not found then raise exception 'Test derzeit nicht verfügbar';end if;
end $$;
create or replace function public.cm_report_3517() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 return (select jsonb_build_object('checked',checked,'problems',problems,'ready',ready,'test',test,
 'accepted',accepted,'requested',requested,'attempts',attempts,'claimed',claimed,
 'history',(select jsonb_agg(s order by day) from cm_safe16.space17 s)) from cm_safe16.alert17 where id=1);
end $$;
revoke all on function cm_safe16.tick17(),public.cm_claim_3517(uuid),public.cm_finish_3517(uuid,boolean),public.cm_test_3517(),public.cm_report_3517() from public,anon,authenticated,service_role;
grant execute on function public.cm_claim_3517(uuid),public.cm_finish_3517(uuid,boolean) to service_role;
grant execute on function public.cm_report_3517(),public.cm_test_3517() to authenticated;
select cron.schedule('cm-alert-3517','*/5 * * * *','select cm_safe16.tick17()');
select cm_safe16.tick17();
notify pgrst,'reload schema';
commit;
