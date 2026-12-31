-- Apply once, in staging first. Requires existing news & member schema.
begin;
create table if not exists dcm_private.mfa_enrollment_windows(user_id uuid primary key references auth.users(id) on delete cascade, expires_at timestamptz not null);
alter table dcm_private.mfa_enrollment_windows enable row level security;
revoke all on dcm_private.mfa_enrollment_windows from public,anon,authenticated;
create or replace function public.dcm_mfa_enrollment_allowed() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from dcm_private.mfa_enrollment_windows w where w.user_id=auth.uid() and w.expires_at>now())
 and (exists(select 1 from dcm_private.news_admins a where a.user_id=auth.uid() and a.active) or exists(select 1 from dcm_member_private.reviewers a where a.user_id=auth.uid() and a.active))
$$;
revoke all on function public.dcm_mfa_enrollment_allowed() from public,anon,authenticated;
grant execute on function public.dcm_mfa_enrollment_allowed() to authenticated;
create or replace function public.dcm_can_publish() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'aal','')='aal2' and exists(select 1 from dcm_private.news_admins a where a.user_id=auth.uid() and a.active)
$$;
create or replace function public.dcm_member_can_review() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'aal','')='aal2' and exists(select 1 from dcm_member_private.reviewers a where a.user_id=auth.uid() and a.active)
$$;
create table if not exists dcm_member_private.audit(id bigint generated always as identity primary key,actor uuid not null,request_id uuid not null,action text not null check(action in ('read','status','delete')),occurred_at timestamptz not null default now());
alter table dcm_member_private.audit enable row level security;
revoke all on dcm_member_private.audit from public,anon,authenticated;
alter function public.dcm_member_detail(uuid) rename to dcm_member_detail_internal;
alter function public.dcm_member_status(uuid,text) rename to dcm_member_status_internal;
alter function public.dcm_member_delete(uuid) rename to dcm_member_delete_internal;
revoke all on function public.dcm_member_detail_internal(uuid),public.dcm_member_status_internal(uuid,text),public.dcm_member_delete_internal(uuid) from public,anon,authenticated;
create function public.dcm_member_detail(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare v jsonb; begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501'; end if;
 v:=public.dcm_member_detail_internal(p_id);
 if v is not null then insert into dcm_member_private.audit(actor,request_id,action) values(auth.uid(),p_id,'read'); end if;
 return v; end $$;
create function public.dcm_member_status(p_id uuid,p_status text) returns boolean language plpgsql security definer set search_path='' as $$
declare v boolean; begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501'; end if;
 v:=public.dcm_member_status_internal(p_id,p_status);
 if v then insert into dcm_member_private.audit(actor,request_id,action) values(auth.uid(),p_id,'status'); end if;
 return v; end $$;
create function public.dcm_member_delete(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare v boolean; begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501'; end if;
 v:=public.dcm_member_delete_internal(p_id);
 if v then insert into dcm_member_private.audit(actor,request_id,action) values(auth.uid(),p_id,'delete'); end if;
 return v; end $$;
revoke all on function public.dcm_member_detail(uuid),public.dcm_member_status(uuid,text),public.dcm_member_delete(uuid) from public,anon,authenticated;
grant execute on function public.dcm_member_detail(uuid),public.dcm_member_status(uuid,text),public.dcm_member_delete(uuid) to authenticated;
commit;
