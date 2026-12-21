-- CalfManager Pro 3.6.2 · Administration ohne Abrechnung
begin;
do $$begin
 if to_regnamespace('cm361') is not null then raise exception 'Simulator erkannt. Bitte ein Projekt mit Stand 3.6.0 verwenden.';end if;
 if to_regclass('cm_safe16.monitor') is null then raise exception 'Systemprüfung 3.5.16 fehlt';end if;
end$$;
create schema if not exists cm362;
revoke all on schema cm362 from public,anon,authenticated;
create table if not exists cm362.team(
 uid uuid primary key references auth.users(id) on delete cascade,
 rights text[] not null check(rights <@ array['service','tech','finance']),
 version uuid not null default gen_random_uuid());
create table if not exists cm362.log(
 id bigint generated always as identity primary key,at timestamptz not null default now(),actor uuid,
 farm uuid,action text not null,reason text,changes jsonb not null default '{}');
create table if not exists cm362.tickets(
 id uuid primary key default gen_random_uuid(),farm uuid,automatic boolean not null default false,
 message text not null,priority int not null check(priority between 1 and 3),
 opened timestamptz not null default now(),assigned uuid,closed timestamptz,version uuid default gen_random_uuid());
create unique index if not exists cm362_unique on cm362.tickets(coalesce(farm,'00000000-0000-0000-0000-000000000000'::uuid),automatic,lower(message)) where closed is null;
create index if not exists cm362_log_farm on cm362.log(farm,id desc);
alter table cm362.team enable row level security;
alter table cm362.log enable row level security;
alter table cm362.tickets enable row level security;
revoke all on all tables in schema cm362 from public,anon,authenticated;
create or replace function public.cm_admin_362(p jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog,cm362 as $$
declare
 me uuid:=auth.uid();root boolean:=coalesce(public.is_platform_admin(),false);
 rights_ text[];new_ text[];prior team%rowtype;
 op text:=p->>'op';f uuid:=(p->>'farm')::uuid;target uuid:=(p->>'uid')::uuid;
 msg text:=btrim(coalesce(p->>'text',''));why text:=btrim(coalesce(p->>'reason',''));
 t tickets%rowtype;svc boolean;tech boolean;alerts_ text[];checked_ timestamptz;
begin
 if me is null then raise insufficient_privilege;end if;
 perform public.cm_check_3515();
 if root then rights_:=array['service','tech','finance'];
 else select rights into rights_ from team where uid=me for share;end if;
 if coalesce(cardinality(rights_),0)=0 then
  if op='read' then return '{}'::jsonb;end if;raise insufficient_privilege;
 end if;
 if coalesce(auth.jwt()->>'aal','')<>'aal2' then
  if op='read' then return jsonb_build_object('verify',case when exists(select from auth.mfa_factors where user_id=me and status='verified' and factor_type='totp') then 'code' else 'setup' end);end if;
  raise insufficient_privilege;
 end if;
 svc:='service'=any(rights_);tech:='tech'=any(rights_);
 if op='read' then
  if tech then
   select alerts,checked into alerts_,checked_ from cm_safe16.monitor where id=1;
   if alerts_ is not null then
    if checked_<now()-interval '45 minutes' then alerts_:=array_append(alerts_,'Systemprüfung seit über 45 Minuten ausstehend');end if;
    insert into tickets(automatic,message,priority) select true,x,3 from unnest(alerts_) x where x is not null on conflict do nothing;
    with done as (update tickets set closed=now(),version=gen_random_uuid() where automatic and closed is null and not(message=any(alerts_)) returning id,message)
    insert into log(action,changes) select 'Systemhinweis behoben',jsonb_build_object('id',id,'Hinweis',message) from done;
   end if;
  end if;
  return jsonb_build_object('root',root,'rights',rights_,'checked',checked_,
   'team',case when root then (select jsonb_agg(to_jsonb(a)||jsonb_build_object('email',u.email)) from team a join auth.users u on u.id=a.uid where cardinality(a.rights)>0) end,
   'farms',case when svc then (select jsonb_agg(jsonb_build_object('id',b.id,'name',b.name,'created',b.created_at,'notes',(select count(*) from log l where l.farm=b.id and action='Notiz')) order by b.name) from public.farms b) end,
   'tickets',(select jsonb_agg(to_jsonb(h) order by h.closed nulls first,h.priority desc,h.opened desc) from
    (select a.*,split_part(u.email,'@',1) as who from tickets a left join auth.users u on a.assigned=u.id where (case when a.farm is null then tech else svc end) and (a.closed is null or a.closed>now()-interval '90 days')) h),
   'audit',case when root then (select jsonb_agg(to_jsonb(l) order by id desc) from (select * from log where action<>'Notiz' order by id desc limit 150) l) end);
 elsif op='roles' and root then
  if target=me or exists(select from public.platform_admins where user_id=target) or not exists(select from auth.users where id=target) then raise exception 'Konto nicht verfügbar oder bereits Plattformadmin';end if;
  if length(why) not between 3 and 500 or jsonb_typeof(p->'rights') is distinct from 'array' then raise exception 'Rollen und Begründung prüfen';end if;
  new_:=array(select distinct jsonb_array_elements_text(p->'rights'));
  if array_position(new_,null) is not null then raise insufficient_privilege;end if;
  insert into team(uid,rights) values(target,'{}') on conflict do nothing;
  select * into prior from team where uid=target for update;
  if (cardinality(prior.rights)>0 or p->>'version' is not null) and prior.version is distinct from (p->>'version')::uuid then raise exception 'Rechte wurden inzwischen geändert. Bitte neu laden.';end if;
  update team set rights=new_,version=gen_random_uuid() where uid=target;
  insert into log(actor,action,reason,changes) values(me,'Rollen geändert',why,jsonb_build_object('Konto',target,'vorher',prior.rights,'nachher',new_));
 elsif op in ('note','history','create') then
  if f is not null then
   if not svc or not exists(select from public.farms where id=f) then raise insufficient_privilege;end if;
  elsif op<>'create' or not tech then raise insufficient_privilege;end if;
  if op='history' then
   return coalesce((select jsonb_agg(to_jsonb(l) order by id desc) from (select a.*,split_part(u.email,'@',1) as who from log a left join auth.users u on u.id=a.actor where a.farm=f order by a.id desc limit 200) l),'[]');
  end if;
  if length(msg) not between 3 and 1500 then raise exception 'Bitte 3 bis 1500 Zeichen eingeben';end if;
  if op='note' then insert into log(actor,farm,action,reason) values(me,f,'Notiz',msg);
  else
   insert into tickets(farm,message,priority) values(f,msg,(p->>'priority')::int) on conflict do nothing returning * into t;
   if not found then raise exception 'Dieser Hinweis ist bereits offen.';end if;
   insert into log(actor,farm,action,reason,changes) values(me,f,'Hinweis erstellt',msg,jsonb_build_object('id',t.id,'Priorität',t.priority));
  end if;
 elsif op in ('claim','close') then
  select * into t from tickets where id=(p->>'id')::uuid for update;
  if not found or (case when t.farm is null then not tech else not svc end) then raise insufficient_privilege;end if;
  if t.closed is not null or t.version is distinct from (p->>'version')::uuid then raise exception 'Hinweis geändert. Bitte neu laden.';end if;
  if op='close' and (t.automatic or length(why) not between 3 and 500) then raise exception 'Systemhinweise schließt die Systemprüfung. Sonst Lösung angeben.';end if;
  update tickets set assigned=me,closed=case when op='close' then now() end,version=gen_random_uuid() where id=t.id;
  insert into log(actor,farm,action,reason,changes) values(me,t.farm,case when op='close' then 'Hinweis behoben' else 'Hinweis übernommen' end,why,jsonb_build_object('id',t.id,'Hinweis',t.message,'vorher',t.assigned));
 else raise insufficient_privilege;end if;
 return 'true';
end$$;
revoke all on function public.cm_admin_362(jsonb) from public,anon;
grant execute on function public.cm_admin_362(jsonb) to authenticated;
commit;
