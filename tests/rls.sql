\set ON_ERROR_STOP on
insert into auth.users(id) values ('11111111-1111-4111-a111-111111111111'),('22222222-2222-4222-a222-222222222222'),('33333333-3333-4333-a333-333333333333');
insert into dcm_private.news_admins(user_id) values ('11111111-1111-4111-a111-111111111111'),('33333333-3333-4333-a333-333333333333');
insert into public.dcm_news(date,category,title,summary,published,approved) values ('2026-12-29','community','Fixture public','Synthetic fixture',true,true),('2026-12-29','community','Fixture hidden','Synthetic hidden',false,true);
set role anon;
do $$begin
 if (select count(*) from public.dcm_news)<>1 then raise exception 'anon read leak'; end if;
 begin insert into public.dcm_news(date,category,title,summary) values(now(),'community','No','No'); raise exception 'anon write allowed'; exception when insufficient_privilege then null; end;
 begin perform public.dcm_can_publish(); raise exception 'anon admin check allowed'; exception when insufficient_privilege then null; end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-a222-222222222222',false);
do $$begin
 if public.dcm_can_publish() then raise exception 'non-admin allowed'; end if;
 if (select count(*) from public.dcm_news)<>1 then raise exception 'non-admin read leak'; end if;
 begin insert into public.dcm_news(date,category,title,summary,approved,published) values(now(),'community','No','No',true,true); raise exception 'non-admin write allowed'; exception when insufficient_privilege then null; end;
 update public.dcm_news set summary='Not permitted' where title='Fixture public'; if found then raise exception 'non-admin update allowed'; end if;
 begin insert into storage.objects(bucket_id,name) values('dcm-news-images','approved/11111111-1111-4111-a111-111111111111.png'); raise exception 'non-admin upload allowed'; exception when insufficient_privilege then null; end;
 begin insert into dcm_private.news_admins values('22222222-2222-4222-a222-222222222222',true); raise exception 'self-grant allowed'; exception when insufficient_privilege then null; end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-a111-111111111111',false);
do $$begin
 if not public.dcm_can_publish() then raise exception 'admin denied'; end if;
 if (select count(*) from public.dcm_news)<>2 then raise exception 'admin hidden read denied'; end if;
 insert into public.dcm_news(date,category,title,summary,approved,published) values(now(),'community','Fixture new','Approved sample',true,true);
 update public.dcm_news set published=false where title='Fixture new'; if not found then raise exception 'admin update denied'; end if;
 begin insert into storage.objects(bucket_id,name) values('private-files','approved/11111111-1111-4111-a111-111111111111.png'); raise exception 'write outside news bucket'; exception when insufficient_privilege then null; end;
 insert into storage.objects(bucket_id,name) values('dcm-news-images','approved/11111111-1111-4111-a111-111111111111.png');
 begin perform count(*) from dcm_private.news_audit; raise exception 'editor audit leak'; exception when insufficient_privilege then null; end;
end$$;
reset role;
do $$begin if (select count(*) from dcm_private.news_audit)<>4 then raise exception 'audit missing'; end if; end$$;
update dcm_private.news_admins set active=false where user_id='11111111-1111-4111-a111-111111111111';
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-a111-111111111111',false);
do $$begin
 if public.dcm_can_publish() then raise exception 'revoked admin still allowed'; end if;
 update public.dcm_news set summary='Not permitted' where title='Fixture public'; if found then raise exception 'revoked write allowed'; end if;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
do $$begin if not public.dcm_can_publish() then raise exception 'second admin denied'; end if; end$$;
reset role;
select 'RLS synthetic tests passed' as result;
