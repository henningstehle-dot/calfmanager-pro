begin;
create table if not exists public.farm_geocodes_356 (
 farm_id uuid primary key references public.farms(id) on delete cascade,
 street_address text not null, postal_code text not null, city text not null,
 lat double precision not null check(lat between 47 and 56),
 lon double precision not null check(lon between 5 and 16),
 provider text not null check(provider in ('nominatim','photon')),
 verified_at timestamptz not null default now()
);
alter table public.farm_geocodes_356 enable row level security;
revoke all on public.farm_geocodes_356 from anon, authenticated;
grant select, insert, update on public.farm_geocodes_356 to authenticated;
drop policy if exists admin_geocodes_356 on public.farm_geocodes_356;
create policy admin_geocodes_356 on public.farm_geocodes_356 for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
commit;
