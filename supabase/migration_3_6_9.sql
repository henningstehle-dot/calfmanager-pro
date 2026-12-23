-- 3.6.9 · zeitlich begrenzte Ausnahmen, keine Aktivierung von Abrechnung oder Sperren
begin;
create table if not exists cm364.exceptions369(
 farm uuid primary key references public.farms(id) on delete cascade,
 kind text not null check(kind in ('trial','access')),
 until_at timestamptz not null, reason text not null, actor uuid not null,
 version uuid not null default gen_random_uuid());
alter table cm364.exceptions369 enable row level security;
revoke all on cm364.exceptions369 from public,anon,authenticated,service_role;

create or replace function public.cm_exception_369(p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,cm364 as $$
declare
 me uuid:=auth.uid(); f uuid:=(p->>'farm')::uuid; op text:=p->>'op';
 why text:=btrim(p->>'reason'); k text:=p->>'kind'; deadline timestamptz;
 oldrow exceptions369%rowtype; cur exceptions369%rowtype;
begin
 if me is null or public.is_platform_admin() is not true or coalesce(auth.jwt()->>'aal','')<>'aal2' then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if op='read' then
  select * into cur from exceptions369 where farm=f;
 elsif op in ('save','cancel') then
  if length(coalesce(why,'')) not between 3 and 500 then raise exception 'Begründung mit 3 bis 500 Zeichen erforderlich';end if;
  perform 1 from public.farms where id=f for update;
  if not found then raise exception 'Betrieb nicht gefunden';end if;
  select * into oldrow from exceptions369 where farm=f;
  if oldrow.version is distinct from (p->>'version')::uuid then raise exception 'Stand geändert. Betriebsdetails erneut öffnen.';end if;
  if op='save' then
   deadline:=(p->>'until')::timestamptz;
   if k is null or k not in ('trial','access') or deadline is null or not isfinite(deadline) or deadline<=now() then raise exception 'Gültige Art und zukünftiges Ablaufdatum erforderlich';end if;
   if k='trial' and not exists(select from contracts where farm=f and started is null and trial_end<deadline) then
    raise exception 'Testphase fehlt oder das Datum verlängert sie nicht';end if;
   insert into exceptions369(farm,kind,until_at,reason,actor) values(f,k,deadline,why,me)
   on conflict(farm) do update set kind=excluded.kind,until_at=excluded.until_at,reason=excluded.reason,actor=me,version=gen_random_uuid() returning * into cur;
  else
   if oldrow.farm is null or oldrow.until_at<=now() then raise exception 'Keine laufende Freigabe';end if;
   update exceptions369 set until_at=now(),version=gen_random_uuid(),actor=me,reason=why where farm=f returning * into cur;
  end if;
  insert into cm362.log(actor,farm,action,reason,changes) values(me,f,case when op='cancel' then 'Sonderfreigabe beendet' when k='trial' then 'Testverlängerung hinterlegt' else 'Sonderfreigabe hinterlegt' end,why,
  jsonb_build_object('Bisheriges Ende',oldrow.until_at,'Neues Ende',cur.until_at,'Art',case when cur.kind='trial' then 'Testverlängerung' else 'Zugang' end));
 else raise insufficient_privilege;end if;
 return jsonb_build_object('entry',case when cur.farm is not null then to_jsonb(cur) end);
end$$;
revoke all on function public.cm_exception_369(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.cm_exception_369(jsonb) to authenticated;
commit;
