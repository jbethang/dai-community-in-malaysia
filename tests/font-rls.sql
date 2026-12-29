\set ON_ERROR_STOP on
set role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
do $$begin
 update public.dcm_news set font_style='myanmar-serif' where title='Fixture public';
 if not found then raise exception 'approved editor font update denied';end if;
 begin update public.dcm_news set font_style='arbitrary-css' where title='Fixture public';raise exception 'invalid font allowed';exception when check_violation then null;end;
end$$;
reset role;
set role anon;
do $$begin
 if (select font_style from public.dcm_news where title='Fixture public')<>'myanmar-serif' then raise exception 'public font unreadable';end if;
 begin update public.dcm_news set font_style='system' where title='Fixture public';raise exception 'anon font update allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-a222-222222222222',false);
do $$begin
 update public.dcm_news set font_style='system' where title='Fixture public';if found then raise exception 'non-admin font update allowed';end if;
end$$;
reset role;
select 'News font access tests passed' as result;
set role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
do $$begin
 update public.dcm_news set gallery_paths=array['archive/futsal-2026/award-01.webp','approved/12345678-1234-4234-a234-123456789abc.jpg'] where title='Fixture public';
 if not found then raise exception 'approved editor gallery update denied';end if;
 begin update public.dcm_news set gallery_paths=array['https://evil.invalid/photo.jpg'] where title='Fixture public';raise exception 'arbitrary URL allowed';exception when check_violation then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-a222-222222222222',false);
do $$begin
 update public.dcm_news set gallery_paths='{}' where title='Fixture public';if found then raise exception 'non-admin gallery edit allowed';end if;
end$$;
reset role;
select 'Gallery access tests passed' as result;
