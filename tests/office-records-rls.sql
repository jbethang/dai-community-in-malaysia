\set ON_ERROR_STOP on
-- Synthetic CI fixtures only. No production data.
update dcm_private.super_admins set active=true where user_id='33333333-3333-4333-a333-333333333333';
set role anon;
do $$begin
 begin perform public.dcm_office_register_list_v2(current_date,false);raise exception 'anon office read allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-a111-111111111111',false);
select set_config('request.jwt.claim.aal','aal2',false);
do $$begin
 begin perform public.dcm_office_register_list_v2(date_trunc('month',current_date)::date,false);raise exception 'editor office read allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_office_register_save_v2(null,null,current_date,'task','','Denied synthetic','normal','','open',null);raise exception 'editor office write allowed';exception when insufficient_privilege then null;end;
 begin perform public.dcm_office_register_trash('00000000-0000-4000-8000-000000000000',1,false);raise exception 'editor office trash allowed';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-a333-333333333333',false);
do $$declare rid uuid; item jsonb; k text; m date:=date_trunc('month',current_date)::date;begin
 foreach k in array array['annual_meeting','semiannual_meeting','emergency_meeting','incoming_letter','outgoing_letter','meeting_minutes','decision','report','follow_up','appointment','community_activity','other'] loop
  if not public.dcm_office_register_save_v2(null,null,current_date,k,'','Synthetic category '||k,'normal','','open',null) then raise exception 'new category not saved';end if;
  if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(m,false)->'rows') x where x->>'kind'=k and x->>'subject'='Synthetic category '||k) then raise exception 'new category not listed';end if;
 end loop;
 begin perform public.dcm_office_register_save_v2(null,null,current_date,'unknown_kind','','Invalid','normal','','open',null);raise exception 'invalid kind accepted';exception when invalid_parameter_value then null;end;
 if not public.dcm_office_register_save_v2(null,null,current_date,'task','=1+1','Synthetic comprehensive office record','urgent','Office team','open',current_date) then raise exception 'create failed';end if;
 select x into item from jsonb_array_elements(public.dcm_office_register_list_v2(m,false)->'rows') x where x->>'subject'='Synthetic comprehensive office record';
 rid:=(item->>'id')::uuid;
 if rid is null or item->>'priority'<>'urgent' or item->>'assigned_role'<>'Office team' or item->>'reference'<>'=1+1' then raise exception 'new fields missing';end if;
 begin perform public.dcm_office_register_save_v2(rid,1,current_date,'task','','Invalid','invalid','','open',null);raise exception 'invalid priority accepted';exception when invalid_parameter_value then null;end;
 if not public.dcm_office_register_save_v2(rid,1,current_date,'meeting','TEST','Synthetic edited office record','high','Secretary','in_progress',null) then raise exception 'edit failed';end if;
 begin perform public.dcm_office_register_trash(rid,1,false);raise exception 'stale trash allowed';exception when serialization_failure then null;end;
 if not public.dcm_office_register_trash(rid,2,false) then raise exception 'trash failed';end if;
 if exists(select 1 from jsonb_array_elements(public.dcm_office_register_list(m)->'rows') x where x->>'id'=rid::text) then raise exception 'deleted row included in old list';end if;
 if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(m,true)->'rows') x where x->>'id'=rid::text) then raise exception 'trash row missing';end if;
 begin perform public.dcm_office_register_save(rid,3,current_date,'task','','Old client','open',null);raise exception 'old client updated trashed row';exception when serialization_failure then null;end;
 if not public.dcm_office_register_trash(rid,3,true) then raise exception 'restore failed';end if;
 if not exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(m,false)->'rows') x where x->>'id'=rid::text and x->>'subject'='Synthetic edited office record' and x->>'priority'='high') then raise exception 'restored fields incorrect';end if;
 if exists(select 1 from jsonb_array_elements(public.dcm_office_register_list_v2(m,true)->'rows') x where x->>'id'=rid::text) then raise exception 'restored record still in trash';end if;
 if not exists(select 1 from public.dcm_activity_log() where action='Moved office record to Trash') or not exists(select 1 from public.dcm_activity_log() where action='Restored office record') then raise exception 'trash activity missing';end if;
end$$;
reset role;
select 'Office Records permission, editing, soft deletion and restoration passed' as result;
