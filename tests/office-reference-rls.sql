\set ON_ERROR_STOP on
-- All data below uses synthetic CI accounts and records only.
do $$begin
 if has_table_privilege('anon','dcm_private.office_reference_reservations','SELECT') or has_table_privilege('authenticated','dcm_private.office_reference_reservations','SELECT') or has_table_privilege('authenticated','dcm_private.office_reference_counters','UPDATE') then raise exception 'Reference reservation access exposed';end if;
end$$;
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-a111-111111111111',false);
select set_config('request.jwt.claim.aal','aal2',false);
do $$begin
 begin perform public.dcm_office_register_save_v2(null,null,current_date,'task','','Denied reference','normal','','open',null);raise exception 'Unauthorized allocator';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
do $$declare day date:=make_date(extract(year from (now() at time zone 'Asia/Kuala_Lumpur'))::int+1,1,1); prefix text; r jsonb; rid uuid; original text; nextref text;begin
 prefix:='DCM/'||extract(year from day)::int||'/';
 -- Earlier migration did not renumber records.
 if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(date_trunc('month',current_date)::date,false)->'rows') x where x->>'subject'='Synthetic category annual_meeting' and x->>'reference'='') then raise exception 'Legacy blank reference changed';end if;
 perform public.dcm_office_register_save_v2(null,null,day,'task','','Synthetic new year automatic','normal','','open',null);
 select x into r from jsonb_array_elements(public.dcm_office_register_list_v2(day,false)->'rows') x where x->>'subject'='Synthetic new year automatic';
 original:=r->>'reference';rid:=(r->>'id')::uuid;
 if original<>prefix||'0001' then raise exception 'New year numbering not started: %',original;end if;
 perform public.dcm_office_register_save_v2(null,null,day,'meeting','','Synthetic second automatic','normal','','open',null);
 if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(day,false)->'rows') x where x->>'reference'=prefix||'0002') then raise exception 'Second reference not sequential';end if;
 perform public.dcm_office_register_save_v2(null,null,day,'meeting',prefix||'0009','Synthetic custom reference','normal','','open',null);
 perform public.dcm_office_register_save_v2(null,null,day,'meeting','','Synthetic after custom','normal','','open',null);
 if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(day,false)->'rows') x where x->>'reference'=prefix||'0010') then raise exception 'Counter not advanced after custom reference';end if;
 begin perform public.dcm_office_register_save_v2(null,null,day,'task',lower(original),'Synthetic duplicate','normal','','open',null);raise exception 'Case insensitive duplicate accepted';exception when unique_violation then null;end;
 perform public.dcm_office_register_save_v2(rid,1,day,'task','CUSTOM-REF','Synthetic edit','normal','','open',null);
 begin perform public.dcm_office_register_save_v2(null,null,day,'task',original,'Synthetic reuse','normal','','open',null);raise exception 'Former reference reassigned';exception when unique_violation then null;end;
 perform public.dcm_office_register_save_v2(rid,2,day,'task',original,'Synthetic revert','normal','','open',null);
 perform public.dcm_office_register_trash(rid,3,false);
 begin perform public.dcm_office_register_save_v2(null,null,day,'task',original,'Synthetic duplicate in trash','normal','','open',null);raise exception 'Trashed reference reassigned';exception when unique_violation then null;end;
 perform public.dcm_office_register_trash(rid,4,true);
 -- Legacy client also allocates blank refs, but never changes role permissions.
 perform public.dcm_office_register_save(null,null,day,'task','','Synthetic legacy client auto','open',null);
 if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(day,false)->'rows') x where x->>'reference'=prefix||'0011') then raise exception 'Legacy client reference missing';end if;
end$$;
reset role;
select 'Office reference permissions, annual sequences, edited and trashed reservations passed' as result;
