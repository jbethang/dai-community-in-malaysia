-- Final MFA gate: apply only after production-audit-preparation.sql and
-- successful supervised enrolment with every active editor and reviewer.
begin;
do $$
begin
 if exists(
   select 1 from (
     select user_id from dcm_private.news_admins where active
     union select user_id from dcm_member_private.reviewers where active
   ) u where not exists(select 1 from auth.mfa_factors f where f.user_id=u.user_id and f.status='verified' and f.factor_type='totp')
 ) then raise exception 'MFA enforcement blocked: active accounts require verified TOTP';end if;
end $$;
create or replace function public.dcm_can_publish() returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'aal','')='aal2' and exists(select 1 from dcm_private.news_admins a where a.user_id=auth.uid() and a.active)
$$;
create or replace function public.dcm_member_can_review() returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'aal','')='aal2' and exists(select 1 from dcm_member_private.reviewers a where a.user_id=auth.uid() and a.active)
$$;
commit;
