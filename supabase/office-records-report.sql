-- Backward-compatible office register reporting fields; no membership data.
begin;
alter table dcm_private.office_register
 add column priority text not null default 'normal' check(priority in ('low','normal','high','urgent')),
 add column assigned_role text not null default '' check(length(assigned_role)<=80),
 add column deleted_at timestamptz,
 add column deleted_by uuid;
create function public.dcm_office_register_list_v2(p_month date,p_trash boolean) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_trash is null or p_month is null or p_month<>date_trunc('month',p_month)::date or p_month<(date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')-interval '23 months')::date or p_month>(date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')+interval '12 months')::date then raise exception 'Invalid month' using errcode='22023';end if;
 select jsonb_build_object('month',p_month,'total',(select count(*) from dcm_private.office_register where work_date>=p_month and work_date<p_month+interval '1 month' and (deleted_at is not null)=p_trash),'rows',coalesce(jsonb_agg(jsonb_build_object('id',id,'date',work_date,'kind',kind,'reference',reference,'subject',subject,'priority',priority,'assigned_role',assigned_role,'deleted_at',deleted_at,'status',status,'due_date',due_date,'version',version) order by work_date desc,id),'[]'::jsonb)) into result from (select * from dcm_private.office_register where work_date>=p_month and work_date<p_month+interval '1 month' and (deleted_at is not null)=p_trash order by work_date desc,id limit 1000) x;
 return result;
end $$;
revoke all on function public.dcm_office_register_list_v2(date,boolean) from public,anon,authenticated;grant execute on function public.dcm_office_register_list_v2(date,boolean) to authenticated;
create or replace function public.dcm_office_register_list(p_month date) returns jsonb language sql stable security definer set search_path='' as $$ select public.dcm_office_register_list_v2(p_month,false) $$;
revoke all on function public.dcm_office_register_list(date) from public,anon,authenticated;grant execute on function public.dcm_office_register_list(date) to authenticated;
create function public.dcm_office_register_save_v2(p_id uuid,p_version integer,p_date date,p_kind text,p_reference text,p_subject text,p_priority text,p_assigned_role text,p_status text,p_due_date date) returns boolean language plpgsql security definer set search_path='' as $$
declare local_today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date; n integer;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_date is null or p_date< (date_trunc('month',local_today)-interval '23 months')::date or p_date>= (date_trunc('month',local_today)+interval '13 months')::date or p_kind is null or p_kind not in ('task','correspondence','meeting','document') or p_reference is null or length(p_reference)>60 or p_subject is null or length(btrim(p_subject)) not between 1 and 160 or p_priority is null or p_priority not in ('low','normal','high','urgent') or p_assigned_role is null or length(btrim(p_assigned_role))>80 or p_status is null or p_status not in ('open','in_progress','completed','archived') or (p_due_date is not null and p_due_date<p_date) then raise exception 'Invalid register fields' using errcode='22023';end if;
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
 if p_date is null or p_date< (date_trunc('month',local_today)-interval '23 months')::date or p_date>= (date_trunc('month',local_today)+interval '13 months')::date or p_kind is null or p_kind not in ('task','correspondence','meeting','document') or p_reference is null or length(p_reference)>60 or p_subject is null or length(btrim(p_subject)) not between 1 and 160 or p_status is null or p_status not in ('open','in_progress','completed','archived') or (p_due_date is not null and p_due_date<p_date) then raise exception 'Invalid register fields' using errcode='22023';end if;
 if p_id is null then
 insert into dcm_private.office_register(work_date,kind,reference,subject,status,due_date,created_by,updated_by) values(p_date,p_kind,btrim(p_reference),btrim(p_subject),p_status,p_due_date,auth.uid(),auth.uid());
 else
 update dcm_private.office_register set work_date=p_date,kind=p_kind,reference=btrim(p_reference),subject=btrim(p_subject),status=p_status,due_date=p_due_date,version=version+1,updated_by=auth.uid(),updated_at=now() where id=p_id and version=p_version and deleted_at is null;
 get diagnostics n=row_count;if n<>1 then raise exception 'Record changed; refresh first' using errcode='40001';end if;
 end if;return true;
end $$;
revoke all on function public.dcm_office_register_save(uuid,integer,date,text,text,text,text,date) from public,anon,authenticated;grant execute on function public.dcm_office_register_save(uuid,integer,date,text,text,text,text,date) to authenticated;

create function public.dcm_office_register_trash(p_id uuid,p_version integer,p_restore boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_id is null or p_version is null or p_restore is null then raise exception 'Invalid request' using errcode='22023';end if;
 update dcm_private.office_register set deleted_at=case when p_restore then null else now() end,deleted_by=case when p_restore then null else auth.uid() end,version=version+1,updated_by=auth.uid(),updated_at=now()
 where id=p_id and version=p_version and (deleted_at is not null)=p_restore;
 get diagnostics n=row_count;if n<>1 then raise exception 'Record changed; refresh first' using errcode='40001';end if;
 return true;
end $$;
revoke all on function public.dcm_office_register_trash(uuid,integer,boolean) from public,anon,authenticated;grant execute on function public.dcm_office_register_trash(uuid,integer,boolean) to authenticated;
alter table dcm_private.office_activity_audit drop constraint office_activity_audit_action_check;
alter table dcm_private.office_activity_audit add constraint office_activity_audit_action_check check(action in ('create','update','delete','trash','restore'));
create or replace function dcm_private.log_office_activity() returns trigger
language plpgsql security definer set search_path='' as $$
declare a text;
begin
 if tg_op='INSERT' then a:='create';
 elsif tg_op='DELETE' then a:='delete';
 elsif old.deleted_at is null and new.deleted_at is not null then a:='trash';
 elsif old.deleted_at is not null and new.deleted_at is null then a:='restore';
 else a:='update';end if;
 insert into dcm_private.office_activity_audit(actor,action) values(auth.uid(),a);
 return null;
end $$;
revoke all on function dcm_private.log_office_activity() from public,anon,authenticated;

create or replace function public.dcm_activity_log()
returns table(occurred_at timestamptz, area text, action text, actor text)
language plpgsql stable security definer set search_path = '' as $$
begin
 if auth.uid() is null or not dcm_private.super_admin_mfa() then
   raise exception 'Not authorised' using errcode='42501';
 end if;
 return query
 with events as (
  (select n.occurred_at,'News'::text as area,
   case n.action when 'create' then 'Created post' when 'update' then 'Updated post' when 'unpublish' then 'Unpublished post' else 'News action' end as action,
   n.actor from dcm_private.news_audit n order by n.occurred_at desc,n.id desc limit 200)
  union all
  (select m.occurred_at,'Private Inbox'::text,case m.action when 'list' then 'Viewed inbox list' when 'read' then 'Viewed application' when 'status' then 'Changed application status' when 'delete' then 'Removed application' else 'Reviewer action' end,m.actor from dcm_member_private.audit m order by m.occurred_at desc,m.id desc limit 200)
  union all
  (select r.occurred_at,'Admin Roles'::text,'Changed account permissions'::text,r.actor from dcm_private.role_audit r order by r.occurred_at desc,r.id desc limit 200)
  union all
  (select o.occurred_at,'Office Register'::text,
   case o.action when 'create' then 'Created office record' when 'update' then 'Updated office record' when 'trash' then 'Moved office record to Trash' when 'restore' then 'Restored office record' else 'Deleted office record' end,o.actor
   from dcm_private.office_activity_audit o order by o.occurred_at desc,o.id desc limit 200)
 ),
 recent as (select e.* from events e order by e.occurred_at desc,e.area,e.action limit 200)
 select e.occurred_at,e.area,e.action,
 case when e.actor is null then 'System' when u.email is null then 'Former or unavailable account' else u.email::text end
 from recent e left join auth.users u on u.id=e.actor
 order by e.occurred_at desc,e.area,e.action;
end;
$$;
revoke all on function public.dcm_activity_log() from public,anon,authenticated;
grant execute on function public.dcm_activity_log() to authenticated;

commit;
