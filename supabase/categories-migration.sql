begin;
alter table public.dcm_news drop constraint if exists dcm_news_category_check;
alter table public.dcm_news add constraint dcm_news_category_check check (category in ('community','education','outreach','meeting','celebration','other','announcement','news','health','legal','humanitarian','employment','sports','culture','youth','family','volunteer','fundraising','emergency','training'));
commit;
