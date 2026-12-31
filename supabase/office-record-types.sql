-- Extend allowed categories without changing any existing record or permission.
begin;
alter table dcm_private.office_register drop constraint office_register_kind_check,
 add constraint office_register_kind_check check(kind in ('task','correspondence','meeting','document','annual_meeting','semiannual_meeting','emergency_meeting','incoming_letter','outgoing_letter','meeting_minutes','decision','report','follow_up','appointment','community_activity','other'));
create or replace function public.dcm_office_register_save_v2(p_id uuid,p_version integer,p_date date,p_kind text,p_reference text,p_subject text,p_priority text,p_assigned_role text,p_status text,p_due_date date) returns boolean language plpgsql security definer set search_path='' as $$
declare local_today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date; n integer;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_date is null or p_date< (date_trunc('month',local_today)-interval '23 months')::date or p_date>= (date_trunc('month',local_today)+interval '13 months')::date or p_kind is null or p_kind not in ('task','correspondence','meeting','document','annual_meeting','semiannual_meeting','emergency_meeting','incoming_letter','outgoing_letter','meeting_minutes','decision','report','follow_up','appointment','community_activity','other') or p_reference is null or length(p_reference)>60 or p_subject is null or length(btrim(p_subject)) not between 1 and 160 or p_priority is null or p_priority not in ('low','normal','high','urgent') or p_assigned_role is null or length(btrim(p_assigned_role))>80 or p_status is null or p_status not in ('open','in_progress','completed','archived') or (p_due_date is not null and p_due_date<p_date) then raise exception 'Invalid register fields' using errcode='22023';end if;
 if p_id is null then
 insert into dcm_private.office_register(work_date,kind,reference,subject,priority,assigned_role,status,due_date,created_by,updated_by) values(p_date,p_kind,btrim(p_reference),btrim(p_subject),p_priority,btrim(p_assigned_role),p_status,p_due_date,auth.uid(),auth.uid());
 else
 update dcm_private.office_register set work_date=p_date,kind=p_kind,reference=btrim(p_reference),subject=btrim(p_subject),priority=p_priority,assigned_role=btrim(p_assigned_role),status=p_status,due_date=p_due_date,version=version+1,updated_by=auth.uid(),updated_at=now() where id=p_id and version=p_version and deleted_at is null;
 get diagnostics n=row_count;if n<>1 then raise exception 'Record changed; refresh first' using errcode='40001';end if;
 end if;return true;
end $$;
revoke all on function public.dcm_office_register_save_v2(uuid,integer,date,text,text,text,text,text,text,date) from public,anon,authenticated;grant execute on function public.dcm_office_register_save_v2(uuid,integer,date,text,text,text,text,text,text,date) to authenticated;

create or replace function public.dcm_office_register_save(p_id uuid,p_version integer,p_date date,p_kind text,p_reference text,p_subject text,p_status text,p_due_date date) returns boolean language plpgsql security definer set search_path='' as $$
declare local_today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date; n integer;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_date is null or p_date< (date_trunc('month',local_today)-interval '23 months')::date or p_date>= (date_trunc('month',local_today)+interval '13 months')::date or p_kind is null or p_kind not in ('task','correspondence','meeting','document','annual_meeting','semiannual_meeting','emergency_meeting','incoming_letter','outgoing_letter','meeting_minutes','decision','report','follow_up','appointment','community_activity','other') or p_reference is null or length(p_reference)>60 or p_subject is null or length(btrim(p_subject)) not between 1 and 160 or p_status is null or p_status not in ('open','in_progress','completed','archived') or (p_due_date is not null and p_due_date<p_date) then raise exception 'Invalid register fields' using errcode='22023';end if;
 if p_id is null then
 insert into dcm_private.office_register(work_date,kind,reference,subject,status,due_date,created_by,updated_by) values(p_date,p_kind,btrim(p_reference),btrim(p_subject),p_status,p_due_date,auth.uid(),auth.uid());
 else
 update dcm_private.office_register set work_date=p_date,kind=p_kind,reference=btrim(p_reference),subject=btrim(p_subject),status=p_status,due_date=p_due_date,version=version+1,updated_by=auth.uid(),updated_at=now() where id=p_id and version=p_version and deleted_at is null;
 get diagnostics n=row_count;if n<>1 then raise exception 'Record changed; refresh first' using errcode='40001';end if;
 end if;return true;
end $$;
revoke all on function public.dcm_office_register_save(uuid,integer,date,text,text,text,text,date) from public,anon,authenticated;grant execute on function public.dcm_office_register_save(uuid,integer,date,text,text,text,text,date) to authenticated;

commit;
