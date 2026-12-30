begin;
alter table public.calf_vaccinations add column if not exists reminder_history jsonb not null default '[]'::jsonb;

-- Only close the matching reminder. Never infer a new administration or dose.
create or replace function public.finish_vaccine_reminder_3817(
 p_farm uuid, p_calf uuid, p_event uuid, p_due date, p_title text
) returns integer language plpgsql security invoker set search_path = '' as $$
declare affected integer;
begin
 if auth.uid() is null or p_due > (statement_timestamp() at time zone 'Europe/Berlin')::date then
   return 0;
 end if;
 update public.calf_vaccinations v
 set next_due_on = null, reminder_history = v.reminder_history ||
   jsonb_build_array(jsonb_build_object('due',p_due,'done_at',statement_timestamp(),'done_by',auth.uid(),'title',p_title))
 where v.farm_id=p_farm and v.calf_id=p_calf and v.id=p_event and v.next_due_on=p_due
 and ('Folgeimpfung: ' || v.vaccine_name)=p_title
 and exists (select 1 from public.calves c where c.id=p_calf and c.farm_id=p_farm and c.status='active' and c.archived_at is null)
 and not exists (select 1 from public.calf_vaccinations l where l.farm_id=p_farm and l.calf_id=p_calf
   and l.administered_on>v.administered_on and (l.medicine_id=v.medicine_id or lower(btrim(l.vaccine_name))=lower(btrim(v.vaccine_name))));
 get diagnostics affected = row_count;
 return affected;
end $$;
revoke all on function public.finish_vaccine_reminder_3817(uuid,uuid,uuid,date,text) from public,anon;
grant execute on function public.finish_vaccine_reminder_3817(uuid,uuid,uuid,date,text) to authenticated;
commit;
