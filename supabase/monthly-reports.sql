-- Already applied to live database. Do not rerun.
-- Monthly aggregate reports. No private request records, identities or credentials are returned.
create function public.dcm_monthly_report(p_month date)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 month_start date; next_month date; now_local date:=(now() at time zone 'Asia/Kuala_Lumpur')::date;
 start_at timestamptz; end_at timestamptz; stats jsonb; office jsonb; membership jsonb; security jsonb;
begin
 if not public.dcm_can_publish() then raise exception 'Not authorised' using errcode='42501'; end if;
 if p_month is null or p_month<>date_trunc('month',p_month)::date or p_month>now_local or p_month< (date_trunc('month',now_local)-interval '23 months')::date then raise exception 'Invalid report month' using errcode='22023'; end if;
 month_start:=p_month; next_month:=(month_start+interval '1 month')::date;
 start_at:=month_start::timestamp at time zone 'Asia/Kuala_Lumpur';end_at:=next_month::timestamp at time zone 'Asia/Kuala_Lumpur';
 select jsonb_build_object(
 'pageviews',coalesce(sum(event_count) filter(where event='home'),0),
 'estimated_visits',coalesce(sum(estimated_visits) filter(where event='home'),0),
 'devices',(select coalesce(jsonb_agg(jsonb_build_object('name',device,'count',n) order by n desc,device),'[]'::jsonb) from (select device,sum(event_count) n from dcm_private.analytics_daily where day>=month_start and day<next_month and event='home' group by device) d),
 'sections',(select coalesce(jsonb_agg(jsonb_build_object('name',event,'count',n) order by n desc,event),'[]'::jsonb) from (select event,sum(event_count) n from dcm_private.analytics_daily where day>=month_start and day<next_month and event<>'home' group by event) s),
 'countries',(select coalesce(jsonb_agg(jsonb_build_object('name',country,'count',n) order by n desc,country),'[]'::jsonb) from (select country,sum(pageviews) n from dcm_private.analytics_country_daily where day>=month_start and day<next_month group by country union all select 'ZZ',greatest(0,coalesce((select sum(event_count) from dcm_private.analytics_daily where day>=month_start and day<next_month and event='home'),0)-coalesce((select sum(pageviews) from dcm_private.analytics_country_daily where day>=month_start and day<next_month),0))) c where n>0),
 'daily',(select coalesce(jsonb_agg(jsonb_build_object('name',d::date,'count',coalesce((select sum(a.event_count) from dcm_private.analytics_daily a where a.day=d::date and a.event='home'),0)) order by d),'[]'::jsonb) from generate_series(month_start::timestamp,least(next_month-1,now_local)::timestamp,interval '1 day') d)
 ) into stats from dcm_private.analytics_daily where day>=month_start and day<next_month;
 select jsonb_build_object('posts',count(*),'published',count(*) filter(where published),'hidden',count(*) filter(where not published),'announcements',count(*) filter(where published and category in ('announcement','emergency'))) into office from public.dcm_news where date>=month_start and date<next_month;
 select jsonb_build_object('news_audit_actions',count(*),'news_actions',coalesce(jsonb_agg(jsonb_build_object('name',action,'count',n) order by action),'[]'::jsonb)) into security from (select action,count(*) n from dcm_private.news_audit where occurred_at>=start_at and occurred_at<end_at group by action) a;
 security:=security||jsonb_build_object('news_audit_actions',(select count(*) from dcm_private.news_audit where occurred_at>=start_at and occurred_at<end_at));
 if public.dcm_member_can_review() then
 select jsonb_build_object('total',count(*),'new',count(*) filter(where kind='new'),'renewal',count(*) filter(where kind='renewal'),'contact',count(*) filter(where kind='contact'),'received',count(*) filter(where status='received'),'reviewing',count(*) filter(where status='reviewing'),'contacted',count(*) filter(where status='contacted'),'closed',count(*) filter(where status='closed')) into membership from dcm_member_private.requests where created_at>=start_at and created_at<end_at;
 security:=security||jsonb_build_object('reviewer_audit_actions',(select count(*) from dcm_member_private.audit where occurred_at>=start_at and occurred_at<end_at));
 end if;
 return jsonb_build_object('month',month_start,'through',least(next_month-1,now_local),'partial',next_month>now_local,'analytics',stats,'office',office,'membership',membership,'security',security);
end $$;
revoke all on function public.dcm_monthly_report(date) from public,anon,authenticated;
grant execute on function public.dcm_monthly_report(date) to authenticated;

-- Admin dashboard notification summaries, scoped to existing permissions.
create function public.dcm_admin_notifications()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare counts jsonb; report_month date:=(date_trunc('month',now() at time zone 'Asia/Kuala_Lumpur')-interval '1 month')::date;
begin
 if not public.dcm_can_publish() then raise exception 'Not authorised' using errcode='42501';end if;
 if public.dcm_member_can_review() then
 select jsonb_build_object('applications',count(*) filter(where kind in ('new','renewal') and status='received'),'messages',count(*) filter(where kind='contact' and status='received'),'reviewing',count(*) filter(where status='reviewing')) into counts from dcm_member_private.requests;
 end if;
 return jsonb_build_object('inbox',counts,'report_month',report_month);
end $$;
revoke all on function public.dcm_admin_notifications() from public,anon,authenticated;
grant execute on function public.dcm_admin_notifications() to authenticated;
