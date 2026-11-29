begin;
create table public.farm_work_orders_340 (
 id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete restrict,
 request_id uuid not null, template_id uuid, name text not null check(length(btrim(name)) between 1 and 120), notes text check(length(notes)<=2000),
 recurring boolean not null, times_per_day integer not null check(times_per_day between 1 and 24), starts_on date not null, ends_on date,
 created_by uuid not null, created_at timestamptz not null default now(), ended_at timestamptz, ended_by uuid,
 unique(farm_id,id), unique(farm_id,request_id), foreign key(farm_id,template_id) references public.farm_task_templates_322(farm_id,id),
 check(ends_on is null or ends_on between starts_on and starts_on+3659), check(recurring or (times_per_day=1 and ends_on is not null and ends_on=starts_on))
);
create table public.farm_work_done_340 (
 farm_id uuid not null, order_id uuid not null, due_date date not null, occurrence integer not null check(occurrence between 1 and 24),
 completed_at timestamptz not null default clock_timestamp(), completed_by uuid not null,
 primary key(farm_id,order_id,due_date,occurrence), foreign key(farm_id,order_id) references public.farm_work_orders_340(farm_id,id)
);
alter table public.farm_work_orders_340 enable row level security;
alter table public.farm_work_done_340 enable row level security;
revoke all on public.farm_work_orders_340,public.farm_work_done_340 from public,anon,authenticated;
create function public.create_farm_work_340(p_farm_id uuid,p_template_id uuid,p_name text,p_recurring boolean,p_times_per_day integer,p_start_date date,p_end_date date,p_notes text,p_request_id uuid) returns integer
language plpgsql security definer set search_path='' as $$
declare a public.farm_work_orders_340%rowtype; d date := (now() at time zone 'Europe/Berlin')::date; e date := case when p_recurring then p_end_date else p_start_date end;
begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 if p_request_id is null or p_recurring is null or p_start_date is null or p_start_date not between d-3660 and d+3660 or coalesce(length(btrim(p_name)),0) not between 1 and 120 or coalesce(length(p_notes),0)>2000 or coalesce(p_times_per_day,0) not between 1 and 24 or (not p_recurring and (p_times_per_day<>1 or (p_end_date is not null and p_end_date<>p_start_date))) or (e is not null and e not between p_start_date and p_start_date+3659) then raise exception 'Ungültige Aufgabendaten'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_farm_id::text||':'||p_request_id::text,340));
 select * into a from public.farm_work_orders_340 where farm_id=p_farm_id and request_id=p_request_id;
 if found then
 if row(a.created_by,a.template_id,a.name,a.recurring,a.times_per_day,a.starts_on,a.ends_on,a.notes) is distinct from row(auth.uid(),p_template_id,btrim(p_name),p_recurring,p_times_per_day,p_start_date,e,p_notes) then raise exception 'Anfragenummer bereits verwendet'; end if;
 return 1; end if;
 if p_template_id is not null and not exists(select 1 from public.farm_task_templates_322 where farm_id=p_farm_id and id=p_template_id and active) then raise exception 'Ungültige Vorlage'; end if;
 insert into public.farm_work_orders_340(farm_id,request_id,template_id,name,notes,recurring,times_per_day,starts_on,ends_on,created_by) values(p_farm_id,p_request_id,p_template_id,btrim(p_name),p_notes,p_recurring,p_times_per_day,p_start_date,e,auth.uid()); return 1;
end $$;
create function public.list_farm_tasks_340(p_farm_id uuid,p_category text default null,p_offset integer default 0,p_after_due date default null,p_after_order uuid default null,p_after_occurrence integer default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare base jsonb; extra jsonb; counts jsonb; done_today bigint; d date := (now() at time zone 'Europe/Berlin')::date;
begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 if (p_after_due is not null and (p_after_order is null or p_after_occurrence is null or p_category is null)) then raise exception 'Ungültiger Cursor'; end if;
 if p_offset is null or p_offset<0 or (p_category is not null and p_category not in ('today','overdue','planned','completed')) then raise exception 'Ungültige Seite'; end if;
 base:=case when p_category is null then public.list_farm_tasks_322(p_farm_id) else jsonb_build_object('today',d,'rows','[]'::jsonb) end;
 if p_category is null then
  base:=jsonb_set(base,'{rows}',coalesce((select jsonb_agg(r.value || jsonb_build_object('recurring',a.recurring) order by r.ordinality) from jsonb_array_elements(base->'rows') with ordinality r(value,ordinality) left join public.calf_task_assignments_322 a on a.farm_id=p_farm_id and a.id::text=r.value->>'assignment_id' and r.value->>'source'='assignment'),'[]'::jsonb));
 end if;
 with dates as (select a.*, a.starts_on+s.n as due from public.farm_work_orders_340 a cross join lateral generate_series(0,least(coalesce(a.ends_on,d),d)-a.starts_on) s(n) where a.farm_id=p_farm_id and a.ended_at is null
 union all select a.*,greatest(a.starts_on,d+1) from public.farm_work_orders_340 a where a.farm_id=p_farm_id and a.ended_at is null and (a.ends_on is null or greatest(a.starts_on,d+1)<=a.ends_on)),
 items as (select a.id,a.name,a.notes,a.due,r.n as occurrence,a.times_per_day,a.recurring,null::timestamptz as completed_at,null::uuid as completed_by,case when a.due<d then 'overdue' when a.due=d then 'today' else 'planned' end as category,true as can_end from dates a cross join lateral generate_series(1,a.times_per_day) r(n) where not exists(select 1 from public.farm_work_done_340 c where c.farm_id=p_farm_id and c.order_id=a.id and c.due_date=a.due and c.occurrence=r.n)
 union all select a.id,a.name,a.notes,c.due_date,c.occurrence,a.times_per_day,a.recurring,c.completed_at,c.completed_by,'completed',false from public.farm_work_done_340 c join public.farm_work_orders_340 a on a.farm_id=c.farm_id and a.id=c.order_id where c.farm_id=p_farm_id and (c.completed_at at time zone 'Europe/Berlin')::date=d)
 , ranked as (select *,row_number() over(partition by category order by due,id,occurrence) as rn from items where p_after_due is null or (due,id,occurrence)>(p_after_due,p_after_order,p_after_occurrence)), stats as (select coalesce(jsonb_object_agg(category,n),'{}'::jsonb) as counts from (select category,count(*) n from items group by category) c)
 select coalesce(jsonb_agg(jsonb_build_object('source','farm','assignment_id',id,'event_id',null,'group_id',null,'calf_id','','ear_tag','Betrieb','box_id',null,'name',name,'notes',notes,'due_date',due,'occurrence',occurrence,'times_per_day',times_per_day,'recurring',recurring,'treatment_day',null,'treatment_days',null,'completed_at',completed_at,'completed_on',(completed_at at time zone 'Europe/Berlin')::date,'completed_by',completed_by,'completed_by_name',public._task_actor_name_322(completed_by),'category',category,'is_treatment',false,'can_end',can_end) order by category,rn), '[]'::jsonb), (select stats.counts from stats), (select count(*) from items where category='completed' and due=d) into extra,counts,done_today from ranked where (p_category is null or category=p_category) and rn>p_offset and rn<=p_offset::bigint+200;
 return jsonb_set(base,'{rows}',(base->'rows')||extra)||jsonb_build_object('farmCounts',counts,'farmDoneToday',done_today);
end $$;
create function public.complete_farm_work_340(p_farm_id uuid,p_order_id uuid,p_due_date date,p_occurrence integer) returns integer language plpgsql security definer set search_path='' as $$
declare a public.farm_work_orders_340%rowtype; n integer;
begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 select * into a from public.farm_work_orders_340 where farm_id=p_farm_id and id=p_order_id for update;
 if not found then raise exception 'Aufgabe nicht vorhanden'; end if;
 if exists(select 1 from public.farm_work_done_340 where farm_id=p_farm_id and order_id=p_order_id and due_date=p_due_date and occurrence=p_occurrence) then return 0; end if;
 if a.ended_at is not null or p_due_date is null or p_occurrence is null or p_due_date<a.starts_on or p_due_date>(now() at time zone 'Europe/Berlin')::date or (a.ends_on is not null and p_due_date>a.ends_on) or p_occurrence not between 1 and a.times_per_day then raise exception 'Ungültige Durchführung'; end if;
 insert into public.farm_work_done_340(farm_id,order_id,due_date,occurrence,completed_by) values(p_farm_id,p_order_id,p_due_date,p_occurrence,auth.uid()) on conflict do nothing; get diagnostics n=row_count; return n;
end $$;
create function public.end_farm_work_340(p_farm_id uuid,p_order_id uuid) returns void language plpgsql security definer set search_path='' as $$ begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 update public.farm_work_orders_340 set ended_at=coalesce(ended_at,clock_timestamp()),ended_by=coalesce(ended_by,auth.uid()) where farm_id=p_farm_id and id=p_order_id; if not found then raise exception 'Aufgabe nicht vorhanden'; end if;
end $$;
create function public.farm_work_history_340(p_farm_id uuid,p_before timestamptz default null) returns jsonb language plpgsql stable security definer set search_path='' as $$ begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 return (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (select a.name,c.due_date,c.occurrence,c.completed_at,public._task_actor_name_322(c.completed_by) as completed_by_name from public.farm_work_done_340 c join public.farm_work_orders_340 a on a.farm_id=c.farm_id and a.id=c.order_id where c.farm_id=p_farm_id and (p_before is null or c.completed_at<p_before) order by c.completed_at desc limit 200) x);
end $$;
create function public.farm_work_history_page_340(p_farm_id uuid,p_before timestamptz default null,p_order uuid default null,p_due date default null,p_occurrence integer default null) returns jsonb language plpgsql stable security definer set search_path='' as $$ begin
 if auth.uid() is null or not public.is_farm_member(p_farm_id) then raise exception 'Kein Betriebszugriff' using errcode='42501'; end if;
 return (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (select c.order_id,a.name,c.due_date,c.occurrence,c.completed_at,public._task_actor_name_322(c.completed_by) as completed_by_name from public.farm_work_done_340 c join public.farm_work_orders_340 a on a.farm_id=c.farm_id and a.id=c.order_id where c.farm_id=p_farm_id and (p_before is null or (c.completed_at,c.order_id,c.due_date,c.occurrence)<(p_before,p_order,p_due,p_occurrence)) order by c.completed_at desc,c.order_id desc,c.due_date desc,c.occurrence desc limit 200) x);
end $$;
create index farm_work_history_page_idx on public.farm_work_done_340(farm_id,completed_at desc,order_id desc,due_date desc,occurrence desc);
revoke all on function public.farm_work_history_page_340(uuid,timestamptz,uuid,date,integer) from public,anon;
grant execute on function public.farm_work_history_page_340(uuid,timestamptz,uuid,date,integer) to authenticated;
revoke all on function public.create_farm_work_340(uuid,uuid,text,boolean,integer,date,date,text,uuid),public.list_farm_tasks_340(uuid,text,integer,date,uuid,integer),public.complete_farm_work_340(uuid,uuid,date,integer),public.end_farm_work_340(uuid,uuid),public.farm_work_history_340(uuid,timestamptz) from public,anon;
grant execute on function public.create_farm_work_340(uuid,uuid,text,boolean,integer,date,date,text,uuid),public.list_farm_tasks_340(uuid,text,integer,date,uuid,integer),public.complete_farm_work_340(uuid,uuid,date,integer),public.end_farm_work_340(uuid,uuid),public.farm_work_history_340(uuid,timestamptz) to authenticated;

-- Resolve pgcrypto's installed schema without widening SECURITY DEFINER search_path.
do $migration$
declare ns text;
begin
 select n.nspname into strict ns from pg_catalog.pg_extension e join pg_catalog.pg_namespace n on n.oid=e.extnamespace where e.extname='pgcrypto';
 execute replace($definition$create or replace function public.create_farm_invitation(p_farm_id uuid,p_email text) returns text language plpgsql security definer set search_path='' as $$declare v_token text;v_email text:=lower(trim(p_email));begin if not public.is_farm_owner(p_farm_id) then raise exception 'Nur Betriebsleiter dürfen einladen';end if;if length(v_email)>254 or v_email !~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' then raise exception 'Ungültige E-Mail-Adresse';end if;if (select count(*) from public.farm_invitations where farm_id=p_farm_id and created_at>now()-interval '1 hour')>=15 then raise exception 'Zu viele Einladungen. Bitte später erneut versuchen';end if;update public.farm_invitations set status='revoked' where farm_id=p_farm_id and email=v_email and status='pending';v_token:=encode(__CRYPTO__.gen_random_bytes(32),'hex');insert into public.farm_invitations(farm_id,email,token_hash,created_by) values(p_farm_id,v_email,encode(__CRYPTO__.digest(v_token,'sha256'),'hex'),auth.uid());return v_token;end$$;$definition$, '__CRYPTO__', quote_ident(ns));
 execute replace($definition$create or replace function public.accept_farm_invitation(p_token text) returns uuid language plpgsql security definer set search_path='' as $$declare v_inv public.farm_invitations%rowtype;v_email text;begin if auth.uid() is null then raise exception 'Bitte zuerst anmelden';end if;select lower(email) into v_email from auth.users where id=auth.uid() and email_confirmed_at is not null;if v_email is null then raise exception 'Bitte E-Mail-Adresse bestätigen';end if;select * into v_inv from public.farm_invitations where token_hash=encode(__CRYPTO__.digest(p_token,'sha256'),'hex') for update;if not found or v_inv.status<>'pending' or v_inv.expires_at<=now() then raise exception 'Einladung ungültig oder abgelaufen';end if;if v_inv.email<>v_email then raise exception 'Bitte mit der eingeladenen E-Mail-Adresse anmelden';end if;insert into public.farm_members(farm_id,user_id,role) values(v_inv.farm_id,auth.uid(),'employee') on conflict(farm_id,user_id) do nothing;update public.farm_invitations set status='accepted',accepted_at=now() where id=v_inv.id;return v_inv.farm_id;end$$;$definition$, '__CRYPTO__', quote_ident(ns));
end $migration$;
commit;
