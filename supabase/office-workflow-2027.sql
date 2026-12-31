-- Office Calendar, meeting/decision notes and real register monthly report.
-- No private inbox data, public access, or legacy record changes.
begin;
alter table dcm_private.office_register
 add column decision_summary text not null default '' check(length(decision_summary)<=500),
 add column related_record_id uuid references dcm_private.office_register(id) on delete set null,
 add constraint office_related_not_self check(related_record_id is null or related_record_id<>id);
create index office_register_active_deadline_idx on dcm_private.office_register(due_date) where deleted_at is null and due_date is not null;
create index office_register_related_idx on dcm_private.office_register(related_record_id) where related_record_id is not null;
create or replace function public.dcm_office_register_list_v2(p_month date,p_trash boolean) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_trash is null or p_month is null or p_month<>date_trunc('month',p_month)::date or p_month<(date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')-interval '23 months')::date or p_month>(date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')+interval '12 months')::date then raise exception 'Invalid month' using errcode='22023';end if;
 select jsonb_build_object('month',p_month,'total',(select count(*) from dcm_private.office_register where work_date>=p_month and work_date<p_month+interval '1 month' and (deleted_at is not null)=p_trash),'rows',coalesce(jsonb_agg(jsonb_build_object('id',id,'date',work_date,'kind',kind,'reference',reference,'subject',subject,'priority',priority,'assigned_role',assigned_role,'deleted_at',deleted_at,'status',status,'due_date',due_date,'version',version,'decision_summary',decision_summary,'related_reference',(select p.reference from dcm_private.office_register p where p.id=x.related_record_id)) order by work_date desc,id),'[]'::jsonb)) into result from (select * from dcm_private.office_register where work_date>=p_month and work_date<p_month+interval '1 month' and (deleted_at is not null)=p_trash order by work_date desc,id limit 1000) x;
 return result;
end $$;
revoke all on function public.dcm_office_register_list_v2(date,boolean) from public,anon,authenticated;grant execute on function public.dcm_office_register_list_v2(date,boolean) to authenticated;

create function public.dcm_office_register_save_v3(p_id uuid,p_version integer,p_date date,p_kind text,p_reference text,p_subject text,p_priority text,p_assigned_role text,p_status text,p_due_date date,p_decision_summary text,p_related_reference text) returns boolean language plpgsql security definer set search_path='' as $$
declare local_today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date; n integer; parent_id uuid;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_date is null or p_date< (date_trunc('month',local_today)-interval '23 months')::date or p_date>= (date_trunc('month',local_today)+interval '13 months')::date or p_kind is null or p_kind not in ('task','correspondence','meeting','document','annual_meeting','semiannual_meeting','emergency_meeting','incoming_letter','outgoing_letter','meeting_minutes','decision','report','follow_up','appointment','community_activity','other') or p_reference is null or length(p_reference)>60 or p_subject is null or length(btrim(p_subject)) not between 1 and 160 or p_priority is null or p_priority not in ('low','normal','high','urgent') or p_assigned_role is null or length(btrim(p_assigned_role))>80 or p_status is null or p_status not in ('open','in_progress','completed','archived') or (p_due_date is not null and p_due_date<p_date) then raise exception 'Invalid register fields' using errcode='22023';end if;
 if p_decision_summary is null or length(btrim(p_decision_summary))>500 or p_related_reference is null or length(btrim(p_related_reference))>60 then raise exception 'Invalid workflow fields' using errcode='22023';end if;
 if btrim(p_related_reference)<>'' then
  -- Serialize link changes, and reserve the current official reference of an existing meeting/decision.
  perform pg_catalog.pg_advisory_xact_lock(482070199::bigint);
  select case when count(*)=1 then (array_agg(p.id))[1] else null end into parent_id
   from dcm_private.office_register p where lower(btrim(p.reference))=lower(btrim(p_related_reference))
   and (p.deleted_at is null or p.id=(select x.related_record_id from dcm_private.office_register x where x.id=p_id));
  if parent_id is null or parent_id=p_id then raise exception 'Related reference unavailable' using errcode='22023';end if;
  if exists(with recursive ancestors(id) as(select parent_id union select r.related_record_id from dcm_private.office_register r join ancestors a on r.id=a.id where r.related_record_id is not null) select 1 from ancestors where id=p_id) then raise exception 'Related reference creates a cycle' using errcode='22023';end if;
 end if;
 if p_id is null then
 insert into dcm_private.office_register(work_date,kind,reference,subject,priority,assigned_role,status,due_date,decision_summary,related_record_id,created_by,updated_by) values(p_date,p_kind,btrim(p_reference),btrim(p_subject),p_priority,btrim(p_assigned_role),p_status,p_due_date,btrim(p_decision_summary),parent_id,auth.uid(),auth.uid());
 else
 update dcm_private.office_register set work_date=p_date,kind=p_kind,reference=btrim(p_reference),subject=btrim(p_subject),priority=p_priority,assigned_role=btrim(p_assigned_role),status=p_status,due_date=p_due_date,decision_summary=btrim(p_decision_summary),related_record_id=parent_id,version=version+1,updated_by=auth.uid(),updated_at=now() where id=p_id and version=p_version and deleted_at is null;
 get diagnostics n=row_count;if n<>1 then raise exception 'Record changed; refresh first' using errcode='40001';end if;
 end if;return true;
end $$;
revoke all on function public.dcm_office_register_save_v3(uuid,integer,date,text,text,text,text,text,text,date,text,text) from public,anon,authenticated;grant execute on function public.dcm_office_register_save_v3(uuid,integer,date,text,text,text,text,text,text,date,text,text) to authenticated;

create function public.dcm_office_calendar(p_month date) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; next_month date:=p_month+interval '1 month'; month_now date:=date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_month is null or p_month<>date_trunc('month',p_month)::date or p_month<month_now-interval '23 months' or p_month>month_now+interval '12 months' then raise exception 'Invalid month' using errcode='22023';end if;
 with events as (
  select work_date event_date,'work'::text event_type,id,reference,subject,kind,status,priority,assigned_role,work_date from dcm_private.office_register where deleted_at is null and work_date>=p_month and work_date<next_month
  union all
  select due_date,'deadline',id,reference,subject,kind,status,priority,assigned_role,work_date from dcm_private.office_register where deleted_at is null and status in ('open','in_progress') and due_date>=p_month and due_date<next_month
 ), limited as(select * from events order by event_date,event_type,id limit 2000)
 select jsonb_build_object('month',p_month,'total',(select count(*) from events),'rows',coalesce(jsonb_agg(to_jsonb(limited) order by event_date,event_type,id),'[]'::jsonb)) into result from limited;
 return result;
end $$;
revoke all on function public.dcm_office_calendar(date) from public,anon,authenticated;
grant execute on function public.dcm_office_calendar(date) to authenticated;
create function public.dcm_office_monthly_summary(p_month date) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; next_month date:=p_month+interval '1 month'; local_today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_month is null or p_month<>date_trunc('month',p_month)::date or p_month>local_today or p_month<(date_trunc('month',local_today)-interval '23 months')::date then raise exception 'Invalid month' using errcode='22023';end if;
 with m as(select * from dcm_private.office_register where deleted_at is null and work_date>=p_month and work_date<next_month),
 due as(select status,due_date from dcm_private.office_register where deleted_at is null and due_date>=p_month and due_date<next_month)
 select jsonb_build_object('month',p_month,'total',count(*),'open',count(*) filter(where status='open'),'in_progress',count(*) filter(where status='in_progress'),'completed',count(*) filter(where status='completed'),'archived',count(*) filter(where status='archived'),'meetings',count(*) filter(where kind in ('meeting','annual_meeting','semiannual_meeting','emergency_meeting')),'decisions',count(*) filter(where kind in ('meeting_minutes','decision')),'followups',count(*) filter(where kind='follow_up'),'urgent',count(*) filter(where priority='urgent'),'deadlines',(select count(*) from due),'open_deadlines',(select count(*) from due where status in ('open','in_progress')),'overdue_deadlines',(select count(*) from due where status in ('open','in_progress') and due_date<local_today),'by_type',(select coalesce(jsonb_agg(jsonb_build_object('name',kind,'count',n) order by kind),'[]'::jsonb) from (select kind,count(*) n from m group by kind) x)) into result from m;
 return result;
end $$;
revoke all on function public.dcm_office_monthly_summary(date) from public,anon,authenticated;
grant execute on function public.dcm_office_monthly_summary(date) to authenticated;
commit;
