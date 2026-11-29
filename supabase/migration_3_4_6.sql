begin;
alter table public.farm_milk_curves add column if not exists weaning_days integer not null default 10 check (weaning_days between 2 and 120);
alter table public.calves add column if not exists weaning jsonb;
create or replace function public.weaning_346(p_farm_id uuid,p_ids uuid[],p_cancel boolean default false) returns void language plpgsql security definer set search_path='' as $$
declare c public.calves%rowtype; m public.farm_milk_curves%rowtype; d date := (now() at time zone 'Europe/Berlin')::date; age integer; a jsonb; b jsonb; pt jsonb; amount numeric; w jsonb;
begin
 if not coalesce(public.is_farm_member(p_farm_id),false) then raise exception 'Keine Berechtigung'; end if;
 if cardinality(p_ids) is null or cardinality(p_ids)=0 or cardinality(p_ids)<>(select count(distinct x) from unnest(p_ids) x) then raise exception 'Ungültige Auswahl'; end if;
 if cardinality(p_ids)<>(select count(*) from public.calves where farm_id=p_farm_id and id=any(p_ids) and status='active') then raise exception 'Auswahl nicht mehr verfügbar'; end if;
 for c in select * from public.calves where farm_id=p_farm_id and id=any(p_ids) and status='active' order by id for update loop
  if p_cancel then
   if c.weaning is null or d >= (c.weaning->>'start_date')::date + (c.weaning->>'days')::integer - 1 then raise exception 'Keine laufende Abtränkung'; end if;
   w:=null;
  else
   if c.weaning is not null then raise exception 'Abtränkung bereits gestartet'; end if;
   select * into m from public.farm_milk_curves where farm_id=p_farm_id and (id=c.milk_curve_id or (breed=c.breed and sex=c.sex)) order by (id=c.milk_curve_id) desc nulls last,id limit 1;
   if not found then raise exception 'Tränkekurve fehlt: %',c.ear_tag; end if;
   age:=greatest(0,d-c.birth_date); a:=null; b:=null;
   for pt in select value from jsonb_array_elements(m.points) order by (value->>'day')::integer loop
    if (pt->>'day')::integer<=age then a:=pt; end if;
    if (pt->>'day')::integer>=age then b:=pt; exit; end if;
   end loop;
   if a is null then amount:=(b->>'liters')::numeric; elsif b is null or a=b then amount:=(a->>'liters')::numeric; else amount:=(a->>'liters')::numeric+((b->>'liters')::numeric-(a->>'liters')::numeric)*(age-(a->>'day')::integer)/((b->>'day')::integer-(a->>'day')::integer); end if;
   if amount is null or amount<=0 then raise exception 'Keine positive Milchmenge: %',c.ear_tag; end if;
   w:=jsonb_build_object('start_date',d,'days',m.weaning_days,'liters',amount,'milk_type',m.milk_type,'grams_per_liter',m.grams_per_liter,'feedings_per_day',m.feedings_per_day);
  end if;
  update public.calves set weaning=w where id=c.id and farm_id=p_farm_id;
  insert into public.calf_events(farm_id,calf_id,event_date,kind,details) values(p_farm_id,c.id,d,'feeding',case when p_cancel then 'Abtränken abgebrochen' else 'Abtränken gestartet: '||round(amount,2)||' l, '||m.weaning_days||' Tage; Ende '||(d+m.weaning_days-1)::text end);
 end loop;
end $$;
revoke all on function public.weaning_346(uuid,uuid[],boolean) from public,anon;
grant execute on function public.weaning_346(uuid,uuid[],boolean) to authenticated;
commit;
