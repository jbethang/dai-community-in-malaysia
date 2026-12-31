-- Reference migration for private aggregate analytics. Already applied to live database; do not run again.
create table dcm_private.analytics_daily(
 day date not null,
 device text not null check(device in ('mobile','tablet','desktop')),
 event text not null check(event in ('home','announcements','about','activities')),
 event_count integer not null default 0 check(event_count between 0 and 20000),
 estimated_visits integer not null default 0 check(estimated_visits between 0 and event_count),
 primary key(day,device,event)
);
alter table dcm_private.analytics_daily enable row level security;
revoke all on dcm_private.analytics_daily from public,anon,authenticated;
create function public.dcm_analytics_record(p_device text,p_event text,p_new_visit boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare updated_rows integer;
begin
 if p_device is null or p_device not in ('mobile','tablet','desktop') or p_event is null or p_event not in ('home','announcements','about','activities') or p_new_visit is null then return false; end if;
 insert into dcm_private.analytics_daily(day,device,event,event_count,estimated_visits)
 values ((now() at time zone 'Asia/Kuala_Lumpur')::date,p_device,p_event,1,case when p_event='home' and p_new_visit then 1 else 0 end)
 on conflict(day,device,event) do update
 set event_count=dcm_private.analytics_daily.event_count+1,
 estimated_visits=dcm_private.analytics_daily.estimated_visits+excluded.estimated_visits
 where dcm_private.analytics_daily.event_count<20000;
 get diagnostics updated_rows=row_count;
 return updated_rows=1;
end $$;
revoke all on function public.dcm_analytics_record(text,text,boolean) from public,anon,authenticated;
grant execute on function public.dcm_analytics_record(text,text,boolean) to service_role;
create function public.dcm_analytics_report(p_days integer default 30)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare endday date:=(now() at time zone 'Asia/Kuala_Lumpur')::date; startday date; output jsonb;
begin
 if not public.dcm_can_publish() then raise exception 'Not authorised' using errcode='42501';end if;
 if p_days is null or p_days not in (7,30,90) then raise exception 'Invalid range' using errcode='22023';end if;
 startday:=endday-(p_days-1);
 select jsonb_build_object(
 'start_date',startday,'end_date',endday,
 'pageviews',coalesce((select sum(event_count) from dcm_private.analytics_daily where day between startday and endday and event='home'),0),
 'estimated_visits',coalesce((select sum(estimated_visits) from dcm_private.analytics_daily where day between startday and endday and event='home'),0),
 'days',(select coalesce(jsonb_agg(jsonb_build_object('day',d::date,'pageviews',coalesce((select sum(a.event_count) from dcm_private.analytics_daily a where a.day=d::date and a.event='home'),0)) order by d),'[]'::jsonb) from generate_series(startday::timestamp,endday::timestamp,interval '1 day') d),
 'devices',(select coalesce(jsonb_agg(jsonb_build_object('device',x.device,'pageviews',x.n) order by x.n desc),'[]'::jsonb) from (select device,sum(event_count) n from dcm_private.analytics_daily where day between startday and endday and event='home' group by device) x),
 'sections',(select coalesce(jsonb_agg(jsonb_build_object('section',x.event,'clicks',x.n) order by x.n desc),'[]'::jsonb) from (select event,sum(event_count) n from dcm_private.analytics_daily where day between startday and endday and event<>'home' group by event) x)
 ) into output;
 return output;
end $$;
revoke all on function public.dcm_analytics_report(integer) from public,anon,authenticated;
grant execute on function public.dcm_analytics_report(integer) to authenticated;
