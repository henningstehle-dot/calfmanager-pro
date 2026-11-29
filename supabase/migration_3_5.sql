begin;
-- Keep existing daily history; use a new endpoint with the same protected storage.
create or replace function public.record_usage_350(p_device text,p_installed boolean,p_version text) returns void language plpgsql security definer set search_path='' as $$
begin
 perform public.record_usage_348(p_device,p_installed,p_version);
end $$;
create or replace function public.admin_metrics_350() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare base jsonb;
begin
 if not public.is_platform_admin() then raise exception 'Keine Administratorberechtigung'; end if;
 base:=public.admin_metrics_348();
 return base || jsonb_build_object(
 'registrations',coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from (
 select u.id,coalesce(nullif(trim(concat_ws(' ',u.raw_user_meta_data->>'first_name',u.raw_user_meta_data->>'last_name')),''),'Name fehlt') name,
 coalesce(f.name,u.raw_user_meta_data->>'stall_farm_name','') farm,
 coalesce(f.city,u.raw_user_meta_data->>'stall_city','') city,u.created_at
 from auth.users u left join lateral (select f.name,f.city from public.farm_members m join public.farms f on f.id=m.farm_id where m.user_id=u.id order by (m.role='owner') desc,f.created_at,f.id limit 1) f on true
 where not exists(select 1 from public.platform_admins p where p.user_id=u.id) order by u.created_at desc limit 20) r),'[]'::jsonb),
 'ranking',coalesce((select jsonb_agg(to_jsonb(r)) from (select u.id,coalesce(nullif(trim(concat_ws(' ',u.raw_user_meta_data->>'first_name',u.raw_user_meta_data->>'last_name')),''),'Name fehlt') name,
 count(*) filter(where x.day>=current_date-6) days7,count(*) filter(where x.day>=current_date-29) days30,count(*) filter(where x.day>=current_date-89) days90,count(*) days,max(x.last_seen) last_seen
 from public.platform_usage_348 x join auth.users u on u.id=x.user_id where x.day>=current_date-364 and not exists(select 1 from public.platform_admins p where p.user_id=u.id) group by u.id,u.raw_user_meta_data) r),'[]'::jsonb),
 'farm_counts',coalesce((select jsonb_object_agg(f.id,(select count(*) from public.calves c where c.farm_id=f.id and c.status='active')) from public.farms f where not (f.id::text in (select jsonb_array_elements_text(public.admin_dashboard_exclusions()->'placeholder_farm_ids')))),'{}'::jsonb),
 'old_versions',(select count(*) from (select distinct on(user_id) user_id,version,last_seen from public.platform_usage_348 order by user_id,last_seen desc) a where a.version<>'3.5.0' and a.last_seen>=now()-interval '30 days' and not exists(select 1 from public.platform_admins p where p.user_id=a.user_id)));
end $$;
revoke all on function public.record_usage_350(text,boolean,text),public.admin_metrics_350() from public,anon;
grant execute on function public.record_usage_350(text,boolean,text),public.admin_metrics_350() to authenticated;
commit;
