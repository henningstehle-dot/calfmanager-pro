begin;
create table if not exists public.sync_stats_3513(
 day date not null, code text not null, hits bigint not null, latest timestamptz not null,
 primary key(day,code)
);
alter table public.sync_stats_3513 enable row level security;
revoke all on public.sync_stats_3513 from public,anon,authenticated;
create or replace function public.sync_issue_3513(p_code text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or p_code is null or p_code not in ('CACHE','READ','SEND','QUEUE') then raise insufficient_privilege; end if;
 insert into public.sync_stats_3513 as s values((now() at time zone 'Europe/Berlin')::date,p_code,1,now())
 on conflict(day,code) do update set hits=s.hits+1,latest=greatest(s.latest,excluded.latest);
 delete from public.sync_stats_3513 where day < (now() at time zone 'Europe/Berlin')::date-29;
end $$;
create or replace function public.sync_report_3513() returns setof public.sync_stats_3513
language plpgsql stable security definer set search_path='' as $$
begin
 if public.is_platform_admin() is not true then raise insufficient_privilege; end if;
 return query select * from public.sync_stats_3513 where day >= (now() at time zone 'Europe/Berlin')::date-29 order by latest desc;
end $$;
revoke all on function public.sync_issue_3513(text),public.sync_report_3513() from public,anon,authenticated;
grant execute on function public.sync_issue_3513(text),public.sync_report_3513() to authenticated;
notify pgrst,'reload schema';
commit;
