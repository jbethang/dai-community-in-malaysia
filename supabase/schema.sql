-- Dedicated public-news database only. Never import private office/member data.
begin;
create schema if not exists dcm_private;
revoke all on schema dcm_private from public, anon, authenticated;
create table if not exists dcm_private.news_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true
);
revoke all on dcm_private.news_admins from public, anon, authenticated;
alter table dcm_private.news_admins enable row level security;
create or replace function public.dcm_can_publish() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from dcm_private.news_admins a where a.user_id = auth.uid() and a.active)
$$;
revoke all on function public.dcm_can_publish() from public, anon;
grant execute on function public.dcm_can_publish() to authenticated;

create table if not exists public.dcm_news (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  category text not null check (category in ('community','education','outreach','meeting','celebration','other','announcement','news','health','legal','humanitarian','employment','sports','culture','youth','family','volunteer','fundraising','emergency','training')),
  font_style text not null default 'system' check (font_style in ('system','myanmar-sans','myanmar-serif')),
  gallery_paths text[] not null default '{}' check (cardinality(gallery_paths)<=30 and array_position(gallery_paths,null) is null and (cardinality(gallery_paths)=0 or array_to_string(gallery_paths,',') ~ '^((approved/[0-9a-f-]{36}\.(jpg|png|webp)|archive/(futsal-2026|culture-2026-part-two)/[a-z]+-[0-9]{2}\.webp)(,|$))+$')),
  title text not null check (length(trim(title)) between 1 and 160),
  summary text not null check (length(trim(summary)) between 1 and 6000),
  title_en text not null default '' check (length(title_en) <= 160),
  summary_en text not null default '' check (length(summary_en) <= 6000),
  location text not null default '' check (length(location) <= 160),
  link text not null default '' check (length(link) <= 500 and (link='' or link ~ '^https://[^[:space:]]+$')),
  image_path text not null default '' check (image_path='' or image_path ~ '^approved/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  published boolean not null default false,
  approved boolean not null default false check (not published or approved),
  created_at timestamptz not null default now()
);
revoke all on public.dcm_news from public, anon, authenticated;
grant select on public.dcm_news to anon, authenticated;
grant insert (date,category,font_style,gallery_paths,title,summary,title_en,summary_en,location,link,image_path,published,approved), update (date,category,font_style,gallery_paths,title,summary,title_en,summary_en,location,link,image_path,published,approved) on public.dcm_news to authenticated;
alter table public.dcm_news enable row level security;
drop policy if exists news_public_read on public.dcm_news;
create policy news_public_read on public.dcm_news for select to anon, authenticated using (published and approved);
drop policy if exists news_admin_read on public.dcm_news;
create policy news_admin_read on public.dcm_news for select to authenticated using ((select public.dcm_can_publish()));
drop policy if exists news_admin_create on public.dcm_news;
create policy news_admin_create on public.dcm_news for insert to authenticated with check ((select public.dcm_can_publish()) and approved);
drop policy if exists news_admin_update on public.dcm_news;
create policy news_admin_update on public.dcm_news for update to authenticated using ((select public.dcm_can_publish())) with check ((select public.dcm_can_publish()) and approved);

create table if not exists dcm_private.news_audit(
  id bigint generated always as identity primary key,
  post_id uuid not null,
  actor uuid,
  action text not null,
  occurred_at timestamptz not null default now()
);
revoke all on dcm_private.news_audit from public, anon, authenticated;
alter table dcm_private.news_audit enable row level security;
create or replace function dcm_private.log_news_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into dcm_private.news_audit(post_id, actor, action) values (new.id, auth.uid(), case when TG_OP='INSERT' then 'create' when not new.published and old.published then 'unpublish' else 'update' end);
  return new;
end;
$$;
revoke all on function dcm_private.log_news_change() from public, anon, authenticated;
drop trigger if exists dcm_news_audit on public.dcm_news;
create trigger dcm_news_audit after insert or update on public.dcm_news for each row execute function dcm_private.log_news_change();
-- Images are explicitly approved for PUBLIC release. Never upload identity/office files.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('dcm-news-images','dcm-news-images',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists dcm_news_image_admin_insert on storage.objects;
create policy dcm_news_image_admin_insert on storage.objects for insert to authenticated
with check (bucket_id='dcm-news-images' and name ~ '^approved/[0-9a-f-]{36}\.(jpg|png|webp)$' and (select public.dcm_can_publish()));
drop policy if exists dcm_news_image_admin_select on storage.objects;
create policy dcm_news_image_admin_select on storage.objects for select to authenticated
using (bucket_id='dcm-news-images' and (select public.dcm_can_publish()));
drop policy if exists dcm_news_image_admin_delete on storage.objects;
create policy dcm_news_image_admin_delete on storage.objects for delete to authenticated
using (bucket_id='dcm-news-images' and (select public.dcm_can_publish()));
commit;
-- In the dashboard only, create each approved Auth user, then grant by verified UUID:
-- insert into dcm_private.news_admins(user_id) values ('<approved-auth-user-uuid>');
-- Revoke access immediately: update dcm_private.news_admins set active=false where user_id='<uuid>';
