begin;
alter table public.farm_boxes add column if not exists sort_order integer;
alter table public.farm_boxes add column if not exists archived_at timestamptz;
alter table public.farm_boxes drop constraint if exists farm_boxes_farm_id_name_key;
create unique index if not exists farm_boxes_active_name_343 on public.farm_boxes(farm_id,name) where archived_at is null;
create or replace function public.reorder_farm_boxes_343(p_farm_id uuid,p_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(public.is_farm_owner(p_farm_id),false) then raise exception 'Keine Berechtigung'; end if;
 perform 1 from public.farms where id=p_farm_id for update;
 if cardinality(p_ids) is distinct from (select count(*)::integer from public.farm_boxes where farm_id=p_farm_id and archived_at is null) or cardinality(p_ids) is distinct from (select count(distinct id)::integer from unnest(p_ids) as u(id)) or exists(select 1 from unnest(p_ids) as u(id) where not exists(select 1 from public.farm_boxes b where b.id=u.id and b.farm_id=p_farm_id and b.archived_at is null)) then raise exception 'Boxenliste hat sich geändert. Bitte aktualisieren.'; end if;
 update public.farm_boxes b set sort_order=u.pos::integer from unnest(p_ids) with ordinality as u(id,pos) where b.id=u.id and b.farm_id=p_farm_id;
end $$;
create or replace function public.archive_farm_box_343(p_farm_id uuid,p_box_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(public.is_farm_owner(p_farm_id),false) then raise exception 'Keine Berechtigung'; end if;
 perform 1 from public.farm_boxes where farm_id=p_farm_id and id=p_box_id and archived_at is null for update;
 if not found then raise exception 'Box nicht gefunden'; end if;
 if exists(select 1 from public.calves where farm_id=p_farm_id and box_id=p_box_id and status='active') then raise exception 'Bitte zuerst alle aktiven Kälber umstallen'; end if;
 update public.farm_boxes set archived_at=now() where farm_id=p_farm_id and id=p_box_id;
end $$;
create or replace function public.guard_archived_box_343() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.box_id is not null and new.status='active' then
  perform 1 from public.farm_boxes where farm_id=new.farm_id and id=new.box_id and archived_at is null for share;
  if not found then raise exception 'Box ist nicht verfügbar'; end if;
 end if;
 return new;
end $$;
drop trigger if exists guard_archived_box_343 on public.calves;
create trigger guard_archived_box_343 before insert or update of box_id,status,farm_id on public.calves for each row execute function public.guard_archived_box_343();
revoke all on function public.reorder_farm_boxes_343(uuid,uuid[]),public.archive_farm_box_343(uuid,uuid),public.guard_archived_box_343() from public,anon;
grant execute on function public.reorder_farm_boxes_343(uuid,uuid[]),public.archive_farm_box_343(uuid,uuid) to authenticated;
commit;
