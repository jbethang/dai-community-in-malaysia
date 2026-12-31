-- DCM: read-only, MFA-protected activity timeline; no business record contents.
begin;
create table if not exists dcm_private.office_activity_audit (
 id bigint generated always as identity primary key,
 actor uuid,
 action text not null check(action in ('create','update','delete')),
 occurred_at timestamptz not null default now()
);
alter table dcm_private.office_activity_audit enable row level security;
revoke all on dcm_private.office_activity_audit from public,anon,authenticated;
create index if not exists dcm_office_activity_time_idx on dcm_private.office_activity_audit(occurred_at desc);
create or replace function dcm_private.log_office_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 insert into dcm_private.office_activity_audit(actor,action)
 values (auth.uid(), case tg_op when 'INSERT' then 'create' when 'UPDATE' then 'update' else 'delete' end);
 return null;
end;
$$;
revoke all on function dcm_private.log_office_activity() from public,anon,authenticated;
create trigger dcm_office_activity_log after insert or update or delete on dcm_private.office_register
 for each row execute function dcm_private.log_office_activity();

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
   case o.action when 'create' then 'Created office record' when 'update' then 'Updated office record' else 'Deleted office record' end,o.actor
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

