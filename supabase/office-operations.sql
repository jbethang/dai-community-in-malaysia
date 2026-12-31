-- Already applied to live database; account assignments are managed separately.
-- DCM office access controls and operations register.
create table dcm_private.super_admins(user_id uuid primary key references auth.users(id) on delete cascade, active boolean not null default true);
alter table dcm_private.super_admins enable row level security;
revoke all on dcm_private.super_admins from public,anon,authenticated;
create table dcm_private.role_audit(id bigint generated always as identity primary key, actor uuid not null, target uuid not null, editor boolean not null, reviewer boolean not null, occurred_at timestamptz not null default now());
alter table dcm_private.role_audit enable row level security;
revoke all on dcm_private.role_audit from public,anon,authenticated;
create function dcm_private.is_super_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from dcm_private.super_admins where user_id=auth.uid() and active) and public.dcm_can_publish() $$;
create function dcm_private.super_admin_mfa() returns boolean language sql stable security definer set search_path='' as $$ select dcm_private.is_super_admin() and coalesce(auth.jwt()->>'aal'='aal2',false) and exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified') $$;
create function dcm_private.office_access() returns boolean language sql stable security definer set search_path='' as $$ select public.dcm_can_publish() and (public.dcm_member_can_review() or dcm_private.super_admin_mfa()) $$;
revoke all on function dcm_private.is_super_admin(),dcm_private.super_admin_mfa(),dcm_private.office_access() from public,anon,authenticated;
create function public.dcm_role_context() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.dcm_can_publish() then raise exception 'Not authorised' using errcode='42501';end if;
 return jsonb_build_object('editor',true,'reviewer',public.dcm_member_can_review(),'super_admin',dcm_private.is_super_admin(),'role_write',dcm_private.super_admin_mfa(),'office_access',dcm_private.office_access(),'server_time',now(),'news_audits_today',(select count(*) from dcm_private.news_audit where occurred_at>=date_trunc('day',now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur'),'role_audits_today',case when dcm_private.super_admin_mfa() then (select count(*) from dcm_private.role_audit where occurred_at>=date_trunc('day',now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur') else null end);
end $$;
revoke all on function public.dcm_role_context() from public,anon,authenticated;grant execute on function public.dcm_role_context() to authenticated;
create function public.dcm_role_list() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not dcm_private.super_admin_mfa() then raise exception 'Super Admin MFA required' using errcode='42501';end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('email',u.email,'editor',coalesce(a.active,false),'reviewer',coalesce(r.active,false),'super_admin',coalesce(s.active,false)) order by u.email),'[]'::jsonb) from auth.users u left join dcm_private.news_admins a on a.user_id=u.id left join dcm_member_private.reviewers r on r.user_id=u.id left join dcm_private.super_admins s on s.user_id=u.id where a.user_id is not null or r.user_id is not null or s.user_id is not null);
end $$;
revoke all on function public.dcm_role_list() from public,anon,authenticated;grant execute on function public.dcm_role_list() to authenticated;
create function public.dcm_role_set(p_email text,p_editor boolean,p_reviewer boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare target_id uuid;
begin
 if not dcm_private.super_admin_mfa() then raise exception 'Super Admin MFA required' using errcode='42501';end if;
 if p_email is null or length(p_email)>254 or p_editor is null or p_reviewer is null then raise exception 'Invalid role request' using errcode='22023';end if;
 select id into target_id from auth.users where lower(email)=lower(btrim(p_email)) and email_confirmed_at is not null;
 if target_id is null then raise exception 'Confirmed existing account required' using errcode='22023';end if;
 if target_id=auth.uid() or exists(select 1 from dcm_private.super_admins where user_id=target_id and active) then raise exception 'Super Admin accounts are protected' using errcode='42501';end if;
 insert into dcm_private.news_admins(user_id,active) values(target_id,p_editor) on conflict(user_id) do update set active=excluded.active;
 insert into dcm_member_private.reviewers(user_id,active) values(target_id,p_reviewer) on conflict(user_id) do update set active=excluded.active;
 insert into dcm_private.role_audit(actor,target,editor,reviewer) values(auth.uid(),target_id,p_editor,p_reviewer);
 return true;
end $$;
revoke all on function public.dcm_role_set(text,boolean,boolean) from public,anon,authenticated;grant execute on function public.dcm_role_set(text,boolean,boolean) to authenticated;
create table dcm_private.office_register(
 id uuid primary key default gen_random_uuid(), work_date date not null,
 kind text not null check(kind in ('task','correspondence','meeting','document')),
 reference text not null default '' check(length(reference)<=60),
 subject text not null check(length(subject) between 1 and 160),
 status text not null default 'open' check(status in ('open','in_progress','completed','archived')),
 due_date date, version integer not null default 1 check(version>0),
 created_by uuid not null, updated_by uuid not null, updated_at timestamptz not null default now()
);
create index office_register_month on dcm_private.office_register(work_date desc,id);
alter table dcm_private.office_register enable row level security;
revoke all on dcm_private.office_register from public,anon,authenticated;
create function public.dcm_office_register_list(p_month date) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_month is null or p_month<>date_trunc('month',p_month)::date or p_month<(date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')-interval '23 months')::date or p_month>(date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')+interval '12 months')::date then raise exception 'Invalid month' using errcode='22023';end if;
 select jsonb_build_object('month',p_month,'total',(select count(*) from dcm_private.office_register where work_date>=p_month and work_date<p_month+interval '1 month'),'rows',coalesce(jsonb_agg(jsonb_build_object('id',id,'date',work_date,'kind',kind,'reference',reference,'subject',subject,'status',status,'due_date',due_date,'version',version) order by work_date desc,id),'[]'::jsonb)) into result from (select * from dcm_private.office_register where work_date>=p_month and work_date<p_month+interval '1 month' order by work_date desc,id limit 1000) x;
 return result;
end $$;
revoke all on function public.dcm_office_register_list(date) from public,anon,authenticated;grant execute on function public.dcm_office_register_list(date) to authenticated;
create function public.dcm_office_register_save(p_id uuid,p_version integer,p_date date,p_kind text,p_reference text,p_subject text,p_status text,p_due_date date) returns boolean language plpgsql security definer set search_path='' as $$
declare local_today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date; n integer;
begin
 if not dcm_private.office_access() then raise exception 'Office role required' using errcode='42501';end if;
 if p_date is null or p_date< (date_trunc('month',local_today)-interval '23 months')::date or p_date>= (date_trunc('month',local_today)+interval '13 months')::date or p_kind is null or p_kind not in ('task','correspondence','meeting','document') or p_reference is null or length(p_reference)>60 or p_subject is null or length(btrim(p_subject)) not between 1 and 160 or p_status is null or p_status not in ('open','in_progress','completed','archived') or (p_due_date is not null and p_due_date<p_date) then raise exception 'Invalid register fields' using errcode='22023';end if;
 if p_id is null then
 insert into dcm_private.office_register(work_date,kind,reference,subject,status,due_date,created_by,updated_by) values(p_date,p_kind,btrim(p_reference),btrim(p_subject),p_status,p_due_date,auth.uid(),auth.uid());
 else
 update dcm_private.office_register set work_date=p_date,kind=p_kind,reference=btrim(p_reference),subject=btrim(p_subject),status=p_status,due_date=p_due_date,version=version+1,updated_by=auth.uid(),updated_at=now() where id=p_id and version=p_version;
 get diagnostics n=row_count;if n<>1 then raise exception 'Record changed; refresh first' using errcode='40001';end if;
 end if;return true;
end $$;
revoke all on function public.dcm_office_register_save(uuid,integer,date,text,text,text,text,date) from public,anon,authenticated;grant execute on function public.dcm_office_register_save(uuid,integer,date,text,text,text,text,date) to authenticated;
