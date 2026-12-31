\set ON_ERROR_STOP on
set role anon;
do $$begin
 begin perform public.dcm_office_calendar(date_trunc('month',current_date)::date);raise exception 'Anon calendar read allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_office_monthly_summary(date_trunc('month',current_date)::date);raise exception 'Anon summary read allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-a111-111111111111',false);
select set_config('request.jwt.claim.aal','aal2',false);
do $$begin
 begin perform public.dcm_office_calendar(date_trunc('month',current_date)::date);raise exception 'Editor calendar read allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_office_monthly_summary(date_trunc('month',current_date)::date);raise exception 'Editor office summary allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_office_register_save_v3(null,null,current_date,'task','','Denied','normal','','open',null,'Private','');raise exception 'Editor notes save allowed';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
do $$declare m date:=date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')::date; r jsonb; parent uuid; child uuid; n jsonb;begin
 perform public.dcm_office_register_save_v3(null,null,m,'meeting','WORKFLOW-PARENT','Synthetic meeting','normal','Office team','open',null,'Synthetic approved decision','');
 select x into r from jsonb_array_elements(public.dcm_office_register_list_v2(m,false)->'rows') x where x->>'reference'='WORKFLOW-PARENT';parent:=(r->>'id')::uuid;
 if parent is null or r->>'decision_summary'<>'Synthetic approved decision' then raise exception 'Meeting decision missing';end if;
 perform public.dcm_office_register_save_v3(null,null,m,'follow_up','WORKFLOW-CHILD','Synthetic action','high','Secretary','open',m+2,'Synthetic follow-up action','WORKFLOW-PARENT');
 select x into r from jsonb_array_elements(public.dcm_office_register_list_v2(m,false)->'rows') x where x->>'reference'='WORKFLOW-CHILD';child:=(r->>'id')::uuid;
 if child is null or r->>'related_reference'<>'WORKFLOW-PARENT' then raise exception 'Related reference missing';end if;
 begin perform public.dcm_office_register_save_v3(parent,1,m,'meeting','WORKFLOW-PARENT','Cycle','normal','','open',null,'','WORKFLOW-CHILD');raise exception 'Cycle allowed';exception when invalid_parameter_value then null;end;
 begin perform public.dcm_office_register_save_v3(null,null,m,'task','','Invalid link','normal','','open',null,'','NONEXISTENT');raise exception 'Missing reference accepted';exception when invalid_parameter_value then null;end;
 perform public.dcm_office_register_save_v3(parent,1,m,'meeting','WORKFLOW-RENAMED','Synthetic meeting','normal','Office team','open',null,'Synthetic approved decision','');
 if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(m,false)->'rows') x where x->>'id'=child::text and x->>'related_reference'='WORKFLOW-RENAMED') then raise exception 'Link broken on reference edit';end if;
 perform public.dcm_office_register_save_v3(null,null,m-1,'task','WORKFLOW-CROSS','Synthetic prior month action','urgent','Office team','open',m+1,'','');
 n:=public.dcm_office_calendar(m);
 if not exists(select 1 from jsonb_array_elements(n->'rows') x where x->>'reference'='WORKFLOW-CROSS' and x->>'event_type'='deadline' and x->>'event_date'=(m+1)::text) then raise exception 'Missing prior-month deadline';end if;
 if not exists(select 1 from jsonb_array_elements(n->'rows') x where x->>'reference'='WORKFLOW-CHILD' and x->>'event_type'='work') then raise exception 'Missing calendar event';end if;
 perform public.dcm_office_register_trash(child,1,false);
 if exists(select 1 from jsonb_array_elements(public.dcm_office_calendar(m)->'rows') x where x->>'id'=child::text) then raise exception 'Trashed event shown';end if;
 perform public.dcm_office_register_trash(child,2,true);
 n:=public.dcm_office_monthly_summary(m);
 if (n->>'meetings')::integer<1 or (n->>'followups')::integer<1 or (n->>'deadlines')::integer<2 then raise exception 'Summary omitted actual register work';end if;
 if n::text like '%Synthetic meeting%' or n::text like '%WORKFLOW-CHILD%' then raise exception 'Summary disclosed record contents';end if;
end$$;
reset role;
select 'Office workflow permission, linked actions, calendar and monthly aggregate passed' as result;
