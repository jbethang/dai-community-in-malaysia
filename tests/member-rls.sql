\set ON_ERROR_STOP on
-- All identities and records below are synthetic.
insert into auth.users(id) values ('44444444-4444-4444-a444-444444444444');
insert into dcm_member_private.reviewers(user_id) values ('44444444-4444-4444-a444-444444444444');
set role anon;
do $$begin
 if not public.dcm_member_available() then raise exception 'intake not open'; end if;
 perform public.dcm_member_submit('contact','Test Applicant','test@example.invalid','0123456789',null,null,'Test only',null,true);
 perform public.dcm_member_submit('new','Test Adult','adult@example.invalid','0199999999',30,null,'Test only','/9j/2Q==',true);
 begin perform public.dcm_member_submit('new','Test Adult','adult@example.invalid','0199999999',17,null,'Test','/9j/2Q==',true);raise exception 'minor card allowed';exception when invalid_parameter_value then null;end;
 begin perform public.dcm_member_submit('contact','Test','test@example.invalid','0123456789',null,null,'Test',null,false);raise exception 'consent bypass';exception when invalid_parameter_value then null;end;
 begin perform public.dcm_member_submit('new','Test','test@example.invalid','0123456789',30,null,'Test','YWJjZGVm',true);raise exception 'bad image allowed';exception when invalid_parameter_value then null;end;
 begin perform public.dcm_member_inbox();raise exception 'anonymous list allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_member_detail('11111111-1111-4111-a111-111111111111');raise exception 'anonymous detail allowed';exception when insufficient_privilege then null;end;
 begin perform count(*) from dcm_member_private.requests;raise exception 'direct read allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
do $$begin
 if not public.dcm_can_publish() then raise exception 'fixture news editor not active';end if;
 if public.dcm_member_can_review() then raise exception 'news editor granted review';end if;
 begin perform public.dcm_member_inbox();raise exception 'editor read allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_member_detail('11111111-1111-4111-a111-111111111111');raise exception 'editor detail allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_member_status('11111111-1111-4111-a111-111111111111','closed');raise exception 'editor update allowed';exception when insufficient_privilege then null;end;
 begin insert into dcm_member_private.reviewers values('33333333-3333-4333-a333-333333333333',true);raise exception 'self grant';exception when insufficient_privilege then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','44444444-4444-4444-a444-444444444444',false);
do $$declare rid uuid;begin
 if not public.dcm_member_can_review() then raise exception 'reviewer denied';end if;
 if public.dcm_can_publish() then raise exception 'reviewer granted news rights';end if;
 if (select count(*) from public.dcm_member_inbox())<>2 then raise exception 'inbox count wrong';end if;
 select id into rid from public.dcm_member_inbox() where kind='new';
 if public.dcm_member_detail(rid)->>'photo' <> '/9j/2Q==' then raise exception 'photo missing';end if;
 if public.dcm_member_delete(rid) then raise exception 'open deletion allowed';end if;
 if not public.dcm_member_status(rid,'closed') then raise exception 'closure denied';end if;
 if not public.dcm_member_delete(rid) then raise exception 'closed deletion denied';end if;
 if public.dcm_member_detail(rid) is not null then raise exception 'deleted detail remains';end if;
end$$;
reset role;
update dcm_member_private.reviewers set active=false;
set role authenticated;
select set_config('request.jwt.claim.sub','44444444-4444-4444-a444-444444444444',false);
do $$begin
 if public.dcm_member_can_review() or public.dcm_member_available() then raise exception 'revocation failed';end if;
 begin perform public.dcm_member_inbox();raise exception 'revoked list allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
select 'Private member access tests passed' as result;
