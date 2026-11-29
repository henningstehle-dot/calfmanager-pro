begin;
create table if not exists public.platform_usage_seconds_352(user_id uuid not null references auth.users(id) on delete cascade, second_at timestamptz not null, primary key(user_id,second_at));
alter table public.platform_usage_seconds_352 enable row level security;
revoke all on public.platform_usage_seconds_352 from anon,authenticated;
create or replace function public.record_usage_352(p_device text,p_installed boolean,p_version text,p_start timestamptz,p_end timestamptz) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Keine Sitzung'; end if;
 if public.is_platform_admin() then return; end if;
 if p_start is null or p_end is null or p_end<=p_start or p_end-p_start>interval '20 seconds' or p_start<now()-interval '60 seconds' or p_end>now()+interval '5 seconds' then raise exception 'Ungültiges Zeitintervall'; end if;
 perform public.record_usage_351(p_device,p_installed,p_version);
 delete from public.platform_usage_seconds_352 where second_at<now()-interval '365 days';
 insert into public.platform_usage_seconds_352 select auth.uid(),s from generate_series(date_trunc('second',p_start),date_trunc('second',p_end)-interval '1 second',interval '1 second') s on conflict do nothing;
end $$;
create or replace function public.admin_metrics_352() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare base jsonb;
begin
 if not public.is_platform_admin() then raise exception 'Keine Administratorberechtigung'; end if;
 base:=public.admin_metrics_351();
 return base || jsonb_build_object('ranking',coalesce((select jsonb_agg(r || jsonb_build_object('minutes7',t.m7,'minutes30',t.m30,'minutes90',t.m90,'minutes',t.total)) from jsonb_array_elements(base->'ranking') r cross join lateral (select count(*) filter(where second_at>=now()-interval '7 days')/60.0 m7,count(*) filter(where second_at>=now()-interval '30 days')/60.0 m30,count(*) filter(where second_at>=now()-interval '90 days')/60.0 m90,count(*)/60.0 total from public.platform_usage_seconds_352 where user_id=(r->>'id')::uuid and second_at>=now()-interval '365 days') t),'[]'::jsonb));
end $$;
revoke all on function public.record_usage_352(text,boolean,text,timestamptz,timestamptz),public.admin_metrics_352() from public,anon;
grant execute on function public.record_usage_352(text,boolean,text,timestamptz,timestamptz),public.admin_metrics_352() to authenticated;
commit;
