-- Voraussetzung: migration_3_5_14.sql, pg_net, pg_cron, Vault und Edge Function notify-registration.
-- In Vault: cm_project_url = eigene Projekt-URL ohne Pfad, cm_admin = eigene bestätigte Admin-Mail.
begin;
alter table public.cm_inbox_3514 add column if not exists ticket uuid;
alter table public.cm_inbox_3514 add column if not exists claimed boolean not null default false;
create or replace function public.cm_recipient_3514() returns text language sql stable security definer set search_path='' as $$
 select u.email from auth.users u join public.platform_admins p on p.user_id=u.id
 where lower(u.email)=lower(trim((select decrypted_secret from vault.decrypted_secrets where name='cm_admin')))
 and u.email_confirmed_at is not null and u.deleted_at is null
 and not exists(select from public.admin_blocked_users b where b.user_id=u.id) limit 1
$$;
create or replace function public.cm_claim_3514(p_ticket uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare address text; result jsonb;
begin
 select public.cm_recipient_3514() into address;
 if address is null then return null; end if;
 update public.cm_inbox_3514 q set claimed=true from auth.users u
 where q.ticket=p_ticket and q.uid=u.id and not q.claimed and not q.failed and q.accepted is null
 and q.requested>now()-interval '90 seconds' and u.deleted_at is null and u.email_confirmed_at is not null
 returning jsonb_build_object('uid',q.uid,'recipient',address,'registered',to_char(u.created_at at time zone 'Europe/Berlin','DD.MM.YYYY HH24:MI')) into result;
 return result;
end $$;
create or replace function public.cm_finish_3514(p_uid uuid,p_ticket uuid,p_ok boolean) returns void language sql security definer set search_path='' as $$
 update public.cm_inbox_3514 set accepted=case when p_ok then now() end,failed=not coalesce(p_ok,false),ticket=null
 where uid=p_uid and ticket=p_ticket and claimed and accepted is null
$$;
create or replace function public.cm_notify_3514() returns void language plpgsql security invoker set search_path='' as $$
declare endpoint text; ready boolean; cutoff timestamptz; item record; rid bigint; nonce uuid;
begin
 if not pg_try_advisory_xact_lock(351414) then return; end if;
 select rtrim(trim(decrypted_secret),'/') into endpoint from vault.decrypted_secrets where name='cm_project_url';
 ready:=coalesce(endpoint ~ '^https://[a-z0-9]{20}[.]supabase[.]co$' and public.cm_recipient_3514() is not null,false);
 update public.cm_mail_state_3514 set heartbeat=now(),configured=ready,
 since_at=coalesce(since_at,case when ready then now() end) returning since_at into cutoff;
 if not ready then return; end if;
 insert into public.cm_inbox_3514(uid) select u.id from auth.users u
 where u.created_at>=cutoff and u.email_confirmed_at is not null and u.deleted_at is null and u.email is not null
 on conflict do nothing;
 update public.cm_inbox_3514 set failed=true,ticket=null where accepted is null and not failed
 and (claimed or attempts>=5) and requested<now()-interval '5 minutes';
 for item in select uid from public.cm_inbox_3514 where accepted is null and not failed and not claimed and attempts<5
 and (requested is null or requested<now()-interval '3 minutes') order by started limit 3 for update skip locked
 loop
 nonce:=gen_random_uuid();
 select net.http_post(url:=endpoint||'/functions/v1/notify-registration',
 headers:=jsonb_build_object('Content-Type','application/json','x-cm-ticket',nonce),
 body:='{}'::jsonb,timeout_milliseconds:=45000) into rid;
 update public.cm_inbox_3514 set ticket=nonce,attempts=attempts+1,request_id=rid,requested=now() where uid=item.uid;
 end loop;
end $$;
revoke all on function public.cm_notify_3514(),public.cm_recipient_3514(),public.cm_claim_3514(uuid),public.cm_finish_3514(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.cm_claim_3514(uuid),public.cm_finish_3514(uuid,uuid,boolean) to service_role;
select public.cm_notify_3514();
do $$begin if not (select configured from public.cm_mail_state_3514) then raise exception 'Vault: cm_project_url und cm_admin prüfen';end if;end $$;
select cron.schedule('cm-registration-3514','*/2 * * * *','select public.cm_notify_3514()');
notify pgrst,'reload schema';
commit;
