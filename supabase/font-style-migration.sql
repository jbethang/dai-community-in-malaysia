-- Add a safe, finite font choice to public news; existing rows keep the system font.
begin;
alter table public.dcm_news add column if not exists font_style text not null default 'system';
do $$
begin
 if not exists(select 1 from pg_constraint where conname='dcm_news_font_style_check' and conrelid='public.dcm_news'::regclass) then
  alter table public.dcm_news add constraint dcm_news_font_style_check check (font_style in ('system','myanmar-sans','myanmar-serif'));
 end if;
end $$;
grant insert (font_style), update (font_style) on public.dcm_news to authenticated;
commit;
select exists(select 1 from information_schema.columns where table_schema='public' and table_name='dcm_news' and column_name='font_style') as font_ready;
