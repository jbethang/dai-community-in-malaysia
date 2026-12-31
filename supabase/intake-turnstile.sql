-- Apply once the Edge Function and widget are tested together.
begin;
revoke execute on function public.dcm_member_submit(text,text,text,text,integer,text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.dcm_member_submit(text,text,text,text,integer,text,text,text,boolean) to service_role;
commit;
