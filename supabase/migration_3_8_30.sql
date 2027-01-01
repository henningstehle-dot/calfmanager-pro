-- 3.8.30 · Nur Lesezugriff auf Ergebnisse des gewählten Kalbs für Betriebsmitglieder
begin;
create index if not exists review_by_calf_3830 on public.review_log_3829(farm_id,calf_id,recorded_at desc);
create or replace function public.review_history_3830(p_farm_id uuid,p_calf_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_farm_member(p_farm_id) is not true or not exists(
   select 1 from public.calves where farm_id=p_farm_id and id=p_calf_id
 ) then raise insufficient_privilege;end if;
 return (select coalesce(jsonb_agg(jsonb_build_object(
   'title',coalesce(nullif(btrim(f.title),''),nullif(btrim(a.name),''),'Nachkontrolle'),
   'outcome',l.outcome,'next',case when l.outcome='check' then l.next_day end,
   'due',l.due,'at',l.recorded_at,'actor',public._task_actor_name_322(l.actor)
 ) order by l.recorded_at desc,l.target,l.occurrence),'[]'::jsonb)
 from public.review_log_3829 l
 left join public.calf_followups f on l.source='followup' and f.farm_id=l.farm_id and f.calf_id=l.calf_id and f.id=l.target
 left join public.calf_task_assignments_322 a on l.source='assignment' and a.farm_id=l.farm_id and a.calf_id=l.calf_id and a.id=l.target
 where l.farm_id=p_farm_id and l.calf_id=p_calf_id);
end $$;
revoke all on function public.review_history_3830(uuid,uuid) from public,anon;
grant execute on function public.review_history_3830(uuid,uuid) to authenticated;
commit;
