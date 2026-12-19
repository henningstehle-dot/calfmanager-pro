-- 2. Erst nach Einrichtung von Vault, pg_net und pg_cron ausführen.
begin;
create or replace function public.cm_notify_3514() returns void language plpgsql
security invoker set search_path='' as $$
declare
 api text; sender text; recipient text; item record; rid bigint; cutoff timestamptz; ready boolean;
begin
 if not pg_try_advisory_xact_lock(351414) then return; end if;
 select decrypted_secret into api from vault.decrypted_secrets where name='cm_resend_key';
 select decrypted_secret into sender from vault.decrypted_secrets where name='cm_from';
 select decrypted_secret into recipient from vault.decrypted_secrets where name='cm_admin';
 ready:=coalesce(length(trim(api))>8 and length(trim(sender))>3 and exists(
 select from public.platform_admins p join auth.users u on u.id=p.user_id
 where lower(u.email)=lower(trim(recipient)) and u.email_confirmed_at is not null
 and not exists(select from public.admin_blocked_users b where b.user_id=p.user_id)),false);
 update public.cm_mail_state_3514 set heartbeat=now(),configured=ready,
 since_at=coalesce(since_at,case when ready then now() end) returning since_at into cutoff;
 if cutoff is null then return; end if;
 update public.cm_inbox_3514 q set accepted=now(), failed=false
 from net._http_response r where r.id=q.request_id and q.accepted is null and r.status_code between 200 and 299;
 update public.cm_inbox_3514 set failed=true where accepted is null and not failed
 and (started<now()-interval '22 hours' or (attempts>=5 and requested<now()-interval '5 minutes'));
 if not ready then return; end if;
 insert into public.cm_inbox_3514(uid)
 select u.id from auth.users u where u.created_at>=cutoff and u.email_confirmed_at is not null
 and u.email is not null and u.deleted_at is null and not exists(select from public.cm_inbox_3514 q where q.uid=u.id)
 on conflict do nothing;
 for item in select q.uid,u.created_at from public.cm_inbox_3514 q join auth.users u on u.id=q.uid
 where q.accepted is null and not q.failed and q.attempts<5 and u.deleted_at is null
 and (q.requested is null or q.requested<now()-interval '3 minutes')
 order by q.started limit 5 for update of q skip locked
 loop
 select net.http_post(url:='https://api.resend.com/emails',
 headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||trim(api),'Idempotency-Key','calf-registration/'||item.uid::text),
 body:=jsonb_build_object('from',trim(sender),'to',jsonb_build_array(trim(recipient)),
 'subject','CalfManager Pro – neue Registrierung',
 'text','Ein neues Konto wurde bestätigt. Registrierung am '||to_char(item.created_at at time zone 'Europe/Berlin','DD.MM.YYYY HH24:MI')||' Uhr (Ortszeit Berlin). Die Details findest du im Administrator-Dashboard unter Nutzerverwaltung.'),
 timeout_milliseconds:=10000) into rid;
 update public.cm_inbox_3514 set attempts=attempts+1,request_id=rid,requested=now() where uid=item.uid;
 end loop;
end $$;
revoke all on function public.cm_notify_3514() from public,anon,authenticated;
select public.cm_notify_3514();
do $$begin
 if not (select configured from public.cm_mail_state_3514) then raise exception 'Vault oder bestätigte Admin-Adresse prüfen';end if;
end $$;
select cron.schedule('cm-registration-3514','*/2 * * * *','select public.cm_notify_3514()');
commit;
