-- Synthetic CI only, not production.
alter table auth.users add column email text, add column email_confirmed_at timestamptz;
update auth.users set email=id::text||'@example.invalid',email_confirmed_at=now();
create table auth.mfa_factors(user_id uuid not null,status text not null);
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('aal',coalesce(current_setting('request.jwt.claim.aal',true),'aal1'))$$;
