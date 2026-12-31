-- Reference copy of the live migration applied on 2026-12-31. Do not rerun on production.
create table dcm_member_private.audit (
  id bigint generated always as identity primary key,
  actor uuid not null,
  request_id uuid,
  action text not null check (action in ('list','read','status','delete')),
  occurred_at timestamptz not null default now(),
  check ((action='list' and request_id is null) or (action<>'list' and request_id is not null))
);
alter table dcm_member_private.audit enable row level security;
revoke all on dcm_member_private.audit from public,anon,authenticated;
create index on dcm_member_private.audit(occurred_at);
create table dcm_private.mfa_enrollment_windows (
 user_id uuid primary key references auth.users(id) on delete cascade,
 expires_at timestamptz not null
);
alter table dcm_private.mfa_enrollment_windows enable row level security;
revoke all on dcm_private.mfa_enrollment_windows from public,anon,authenticated;
create or replace function public.dcm_mfa_enrollment_allowed() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from dcm_private.mfa_enrollment_windows w where w.user_id=auth.uid() and w.expires_at>now())
 and (exists(select 1 from dcm_private.news_admins a where a.user_id=auth.uid() and a.active)
 or exists(select 1 from dcm_member_private.reviewers a where a.user_id=auth.uid() and a.active))
$$;
revoke all on function public.dcm_mfa_enrollment_allowed() from public,anon,authenticated;
grant execute on function public.dcm_mfa_enrollment_allowed() to authenticated;
create or replace function public.dcm_member_inbox() returns table(id uuid,kind text,full_name text,created_at timestamptz,status text)
language plpgsql security definer set search_path='' as $$
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501';end if;
 insert into dcm_member_private.audit(actor,action) values(auth.uid(),'list');
 return query select r.id,r.kind,r.full_name,r.created_at,r.status from dcm_member_private.requests r order by r.created_at desc limit 500;
end $$;
create or replace function public.dcm_member_detail(p_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare v jsonb;
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501';end if;
 select jsonb_build_object('id',r.id,'kind',r.kind,'full_name',r.full_name,'email',r.email,'phone',r.phone,'age',r.age,'community_card',r.community_card,'message',r.message,'created_at',r.created_at,'status',r.status,'photo',case when r.photo is not null then replace(encode(r.photo,'base64'),chr(10),'') else null end) into v from dcm_member_private.requests r where r.id=p_id;
 if v is not null then insert into dcm_member_private.audit(actor,request_id,action) values(auth.uid(),p_id,'read');end if;
 return v;
end $$;
create or replace function public.dcm_member_status(p_id uuid,p_status text) returns boolean
language plpgsql security definer set search_path='' as $$
declare changed boolean;
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501';end if;
 if p_status is null or p_status not in ('received','reviewing','contacted','closed') then raise exception 'Invalid status' using errcode='22023';end if;
 update dcm_member_private.requests set status=p_status,reviewed_at=now(),reviewed_by=auth.uid() where id=p_id;
 changed:=found;
 if changed then insert into dcm_member_private.audit(actor,request_id,action) values(auth.uid(),p_id,'status');end if;
 return changed;
end $$;
create or replace function public.dcm_member_delete(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare changed boolean;
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501';end if;
 delete from dcm_member_private.requests where id=p_id and status='closed';
 changed:=found;
 if changed then insert into dcm_member_private.audit(actor,request_id,action) values(auth.uid(),p_id,'delete');end if;
 return changed;
end $$;
revoke all on function public.dcm_member_inbox(),public.dcm_member_detail(uuid),public.dcm_member_status(uuid,text),public.dcm_member_delete(uuid) from public,anon,authenticated;
grant execute on function public.dcm_member_inbox(),public.dcm_member_detail(uuid),public.dcm_member_status(uuid,text),public.dcm_member_delete(uuid) to authenticated;
