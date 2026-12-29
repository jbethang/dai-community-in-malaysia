-- Isolated private intake. Do not add this schema to exposed Data API schemas.
-- Run in the dedicated Supabase project, not the private office system.
begin;
create schema if not exists dcm_member_private;
revoke all on schema dcm_member_private from public, anon, authenticated;
create table if not exists dcm_member_private.reviewers (
 user_id uuid primary key references auth.users(id) on delete cascade,
 active boolean not null default true
);
create table if not exists dcm_member_private.requests (
 id uuid primary key default gen_random_uuid(),
 kind text not null check (kind in ('new','renewal','contact')),
 full_name text not null check (length(full_name) between 1 and 120),
 email text not null check (length(email) between 5 and 254),
 phone text not null check (length(phone) between 7 and 24),
 age integer check (age between 18 and 120),
 community_card text check (length(community_card) <= 60),
 message text not null check (length(message) <= 2000),
 -- JPEG only, submitted as base64 and kept private, never in public news storage.
 photo bytea check (octet_length(photo) between 4 and 204800),
 consent_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 status text not null default 'received' check (status in ('received','reviewing','contacted','closed')),
 reviewed_at timestamptz,
 reviewed_by uuid
);
alter table dcm_member_private.reviewers enable row level security;
alter table dcm_member_private.requests enable row level security;
revoke all on all tables in schema dcm_member_private from public, anon, authenticated;
create index if not exists dcm_member_requests_created on dcm_member_private.requests(created_at desc);
create or replace function public.dcm_member_can_review() returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from dcm_member_private.reviewers r where r.user_id=auth.uid() and r.active)
$$;
revoke all on function public.dcm_member_can_review() from public, anon, authenticated;
grant execute on function public.dcm_member_can_review() to authenticated;

create or replace function public.dcm_member_available() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from dcm_member_private.reviewers where active)
$$;
revoke all on function public.dcm_member_available() from public, anon, authenticated;
grant execute on function public.dcm_member_available() to anon, authenticated;

create or replace function public.dcm_member_submit(p_kind text,p_name text,p_email text,p_phone text,p_age integer,p_card text,p_message text,p_photo text,p_consent boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 v_id uuid; v_photo bytea; v_email text; v_phone text;
begin
 if not public.dcm_member_available() then raise exception 'Intake unavailable' using errcode='P0001'; end if;
 if p_consent is distinct from true or p_kind is null or p_kind not in ('new','renewal','contact') or
    p_name is null or length(btrim(p_name)) not between 1 and 120 or
    p_email is null or length(btrim(p_email)) not between 5 and 254 or
    p_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or
    p_phone is null or p_phone !~ '^[+0-9 ()-]{7,24}$' or length(regexp_replace(p_phone,'[^0-9]','','g')) not between 7 and 15 or
    length(coalesce(p_card,'')) > 60 or length(coalesce(p_message,'')) > 2000 or
    (p_kind in ('new','renewal') and (p_age is null or p_age not between 18 and 120 or p_photo is null)) or
    (p_kind='renewal' and length(btrim(coalesce(p_card,'')))=0) or
    (p_kind='contact' and (p_age is not null or p_photo is not null or p_card is not null or length(btrim(coalesce(p_message,'')))=0))
 then raise exception 'Invalid request' using errcode='22023'; end if;
 if p_photo is not null then
   if length(p_photo) not between 8 and 273068 or p_photo !~ '^[A-Za-z0-9+/]+={0,2}$' then
      raise exception 'Invalid photo' using errcode='22023';
   end if;
   v_photo:=decode(p_photo,'base64');
   if octet_length(v_photo) not between 4 and 204800 or substring(v_photo from 1 for 3)<>decode('ffd8ff','hex')
      or substring(v_photo from octet_length(v_photo)-1 for 2)<>decode('ffd9','hex') then
      raise exception 'Invalid JPEG' using errcode='22023';
   end if;
 end if;
 v_email:=lower(btrim(p_email)); v_phone:=regexp_replace(p_phone,'[^0-9]','','g');
 -- Serialize intake and bound storage/spam; this is not a full bot-protection service.
 perform pg_advisory_xact_lock(764312921);
 if (select count(*) from dcm_member_private.requests where created_at > now()-interval '1 hour') >= 30
 or (select count(*) from dcm_member_private.requests where created_at > now()-interval '24 hours') >= 100
 or (select count(*) from dcm_member_private.requests where created_at > now()-interval '24 hours' and (email=v_email or phone=v_phone)) >= 3
 or (select count(*) from dcm_member_private.requests) >= 500 then
   raise exception 'Intake temporarily unavailable' using errcode='P0001';
 end if;
 insert into dcm_member_private.requests(kind,full_name,email,phone,age,community_card,message,photo)
 values(p_kind,btrim(p_name),v_email,v_phone,p_age,nullif(btrim(coalesce(p_card,'')),''),btrim(coalesce(p_message,'')),v_photo)
 returning id into v_id;
 return v_id;
end $$;
revoke all on function public.dcm_member_submit(text,text,text,text,integer,text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.dcm_member_submit(text,text,text,text,integer,text,text,text,boolean) to anon, authenticated;

create or replace function public.dcm_member_inbox() returns table(id uuid,kind text,full_name text,created_at timestamptz,status text)
language plpgsql security definer set search_path='' as $$
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501'; end if;
 return query select r.id,r.kind,r.full_name,r.created_at,r.status from dcm_member_private.requests r order by r.created_at desc limit 500;
end $$;
create or replace function public.dcm_member_detail(p_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare v jsonb;
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501'; end if;
 select jsonb_build_object('id',r.id,'kind',r.kind,'full_name',r.full_name,'email',r.email,'phone',r.phone,
 'age',r.age,'community_card',r.community_card,'message',r.message,'created_at',r.created_at,'status',r.status,
 'photo',case when r.photo is not null then replace(encode(r.photo,'base64'),chr(10),'') else null end)
 into v from dcm_member_private.requests r where r.id=p_id;
 return v;
end $$;
create or replace function public.dcm_member_status(p_id uuid,p_status text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501'; end if;
 if p_status is null or p_status not in ('received','reviewing','contacted','closed') then raise exception 'Invalid status' using errcode='22023'; end if;
 update dcm_member_private.requests set status=p_status,reviewed_at=now(),reviewed_by=auth.uid() where id=p_id;
 return found;
end $$;
create or replace function public.dcm_member_delete(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not public.dcm_member_can_review() then raise exception 'Not authorised' using errcode='42501'; end if;
 delete from dcm_member_private.requests where id=p_id and status='closed';
 return found;
end $$;
revoke all on function public.dcm_member_inbox(),public.dcm_member_detail(uuid),public.dcm_member_status(uuid,text),public.dcm_member_delete(uuid) from public, anon, authenticated;
grant execute on function public.dcm_member_inbox(),public.dcm_member_detail(uuid),public.dcm_member_status(uuid,text),public.dcm_member_delete(uuid) to authenticated;
commit;
-- Owner must explicitly grant access to vetted reviewers by their verified auth.users UUID.
-- insert into dcm_member_private.reviewers(user_id) values ('<verified UUID>');
-- The news-admin allowlist does not grant access to member applications.
