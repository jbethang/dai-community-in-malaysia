\set ON_ERROR_STOP on
-- Synthetic CI only. All existing tests use synthetic UUIDs.
insert into dcm_private.super_admins(user_id) values('33333333-3333-4333-a333-333333333333');
insert into auth.mfa_factors(user_id,status) values ('33333333-3333-4333-a333-333333333333','verified');
update dcm_private.news_admins set active=true where user_id='11111111-1111-4111-a111-111111111111';
set role anon;
do $$begin
 begin perform public.dcm_activity_log();raise exception 'anon activity log allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-a111-111111111111',false);
select set_config('request.jwt.claim.aal','aal2',false);
do $$begin
 begin perform public.dcm_activity_log();raise exception 'ordinary editor activity log allowed';exception when insufficient_privilege then null;end;
 begin perform count(*) from dcm_private.office_activity_audit;raise exception 'direct audit read allowed';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
select set_config('request.jwt.claim.aal','aal1',false);
do $$begin
 begin perform public.dcm_activity_log();raise exception 'unverified super admin activity log allowed';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.aal','aal2',false);
do $$declare rid uuid;begin
 if not public.dcm_office_register_save(null,null,current_date,'task','TEST','Sensitive synthetic subject','open',null) then raise exception 'office create failed';end if;
 select (x->>'id')::uuid into rid from jsonb_array_elements(public.dcm_office_register_list(date_trunc('month',current_date)::date)->'rows') x where x->>'subject'='Sensitive synthetic subject';
 if not public.dcm_office_register_save(rid,1,current_date,'task','TEST','Sensitive synthetic subject','completed',null) then raise exception 'office update failed';end if;
 if (select count(*) from public.dcm_activity_log() where area='Office Register')<>2 then raise exception 'office actions missing';end if;
 if not public.dcm_role_set('11111111-1111-4111-a111-111111111111@example.invalid',true,false) then raise exception 'role update failed';end if;
 if not exists(select 1 from public.dcm_activity_log() where area='Admin Roles') then raise exception 'role history missing';end if;
 if not exists(select 1 from public.dcm_activity_log() where area='News') then raise exception 'news history missing';end if;
 if not exists(select 1 from public.dcm_activity_log() where area='Private Inbox') then raise exception 'review history missing';end if;
 if exists(select 1 from public.dcm_activity_log() a where row_to_json(a)::text like '%Sensitive synthetic subject%') then raise exception 'private record leak';end if;
 if not exists(select 1 from public.dcm_activity_log() where action='Updated office record' and actor='33333333-3333-4333-a333-333333333333@example.invalid') then raise exception 'actor/action mismatch';end if;
 begin perform count(*) from dcm_private.office_activity_audit;raise exception 'superadmin could directly access table';exception when insufficient_privilege then null;end;
end$$;
reset role;
update dcm_private.super_admins set active=false;
set role authenticated;
do $$begin
 begin perform public.dcm_activity_log();raise exception 'revoked superadmin activity log allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
select 'Admin activity privacy and recording tests passed' as result;
