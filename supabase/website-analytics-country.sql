-- Already applied to the live database. Do not rerun.
-- Country-level totals only; existing historical visits remain Unknown.
create table dcm_private.analytics_country_daily(
 day date not null,
 country text not null check(country ~ '^[A-Z]{2}$' and country not in ('ZZ','XX')),
 pageviews integer not null default 0 check(pageviews between 0 and 60000),
 primary key(day,country)
);
alter table dcm_private.analytics_country_daily enable row level security;
revoke all on dcm_private.analytics_country_daily from public,anon,authenticated;
create function public.dcm_analytics_record_country(p_device text,p_event text,p_new_visit boolean,p_country text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.dcm_analytics_record(p_device,p_event,p_new_visit) then return false; end if;
 if p_event='home' and p_country ~ '^[A-Z]{2}$' and p_country not in ('XX','ZZ') then
 insert into dcm_private.analytics_country_daily(day,country,pageviews)
 values ((now() at time zone 'Asia/Kuala_Lumpur')::date,p_country,1)
 on conflict(day,country) do update set pageviews=dcm_private.analytics_country_daily.pageviews+1;
 end if;
 return true;
end $$;
revoke all on function public.dcm_analytics_record_country(text,text,boolean,text) from public,anon,authenticated;
grant execute on function public.dcm_analytics_record_country(text,text,boolean,text) to service_role;
create or replace function public.dcm_analytics_report(p_days integer default 30)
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
 'countries',(select coalesce(jsonb_agg(jsonb_build_object('country',x.country,'pageviews',x.n) order by x.n desc,x.country),'[]'::jsonb) from (select country,sum(pageviews) n from dcm_private.analytics_country_daily where day between startday and endday group by country union all select 'ZZ', greatest(0,coalesce((select sum(event_count) from dcm_private.analytics_daily where day between startday and endday and event='home'),0)-coalesce((select sum(pageviews) from dcm_private.analytics_country_daily where day between startday and endday),0))) x where x.n>0),
 'sections',(select coalesce(jsonb_agg(jsonb_build_object('section',x.event,'clicks',x.n) order by x.n desc),'[]'::jsonb) from (select event,sum(event_count) n from dcm_private.analytics_daily where day between startday and endday and event<>'home' group by event) x)
 ) into output;
 return output;
end $$;
revoke all on function public.dcm_analytics_report(integer) from public,anon,authenticated;
grant execute on function public.dcm_analytics_report(integer) to authenticated;
