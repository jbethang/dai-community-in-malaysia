begin;
alter table public.dcm_news add column if not exists gallery_paths text[] not null default '{}';
do $$
begin
 if not exists(select 1 from pg_constraint where conname='dcm_news_gallery_paths_check' and conrelid='public.dcm_news'::regclass) then
  alter table public.dcm_news add constraint dcm_news_gallery_paths_check check (
   cardinality(gallery_paths)<=30 and array_position(gallery_paths,null) is null and
   (cardinality(gallery_paths)=0 or array_to_string(gallery_paths,',') ~ '^((approved/[0-9a-f-]{36}\.(jpg|png|webp)|archive/(futsal-2026|culture-2026-part-two)/[a-z]+-[0-9]{2}\.webp)(,|$))+$')
  );
 end if;
end $$;
grant insert (gallery_paths), update (gallery_paths) on public.dcm_news to authenticated;
commit;
