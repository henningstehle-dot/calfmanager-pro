begin;
-- Independent endpoint: no silent return for malformed input or missing session.
create or replace function public.record_usage_351(p_device text,p_installed boolean,p_version text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Keine Sitzung'; end if;
 if public.is_platform_admin() then return; end if;
 if p_device is null or p_device not in ('Smartphone','Tablet','Desktop') or p_installed is null or p_version is null or p_version !~ '^[0-9]+[.][0-9]+[.][0-9]+$' then raise exception 'Ungültige Nutzungsdaten'; end if;
 delete from public.platform_usage_348 where day < (now() at time zone 'Europe/Berlin')::date-364;
 insert into public.platform_usage_348(user_id,day,last_seen,device,installed,version)
 values(auth.uid(),(now() at time zone 'Europe/Berlin')::date,now(),p_device,p_installed,p_version)
 on conflict(user_id,day) do update set last_seen=excluded.last_seen,device=excluded.device,installed=excluded.installed,version=excluded.version;
end $$;
create or replace function public.admin_metrics_351() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_platform_admin() then raise exception 'Keine Administratorberechtigung'; end if;
 return public.admin_metrics_350() || jsonb_build_object(
 'last_logins',coalesce((select jsonb_agg(to_jsonb(t) order by t.last_sign_in_at desc) from (select u.id,coalesce(nullif(trim(concat_ws(' ',u.raw_user_meta_data->>'first_name',u.raw_user_meta_data->>'last_name')),''),'Name fehlt') name,u.last_sign_in_at from auth.users u where u.last_sign_in_at is not null and not exists(select 1 from public.platform_admins p where p.user_id=u.id) order by u.last_sign_in_at desc limit 10) t),'[]'::jsonb),
 'farm_owners',coalesce((select jsonb_object_agg(t.farm_id,t.ids) from (select m.farm_id,jsonb_agg(p.public_id order by p.public_id) ids from public.farm_members m join public.user_public_ids p on p.user_id=m.user_id where m.role='owner' group by m.farm_id) t),'{}'::jsonb),
 'old_versions',(select count(*) from (select distinct on(user_id) user_id,version,last_seen from public.platform_usage_348 order by user_id,last_seen desc) a where a.version<>'3.5.1' and a.last_seen>=now()-interval '30 days' and not exists(select 1 from public.platform_admins p where p.user_id=a.user_id)));
end $$;
revoke all on function public.record_usage_351(text,boolean,text),public.admin_metrics_351() from public,anon;
grant execute on function public.record_usage_351(text,boolean,text),public.admin_metrics_351() to authenticated;
commit;
