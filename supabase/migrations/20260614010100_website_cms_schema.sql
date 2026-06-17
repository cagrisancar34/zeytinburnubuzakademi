create extension if not exists pgcrypto;

create or replace function public.akdm_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  slug text not null default 'global',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  title text not null default '',
  subtitle text not null default '',
  excerpt text not null default '',
  body text not null default '',
  label text not null default '',
  href text not null default '',
  cta_label text not null default '',
  cta_href text not null default '',
  media_url text not null default '',
  media_alt text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  seo_image_url text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, slug)
);

create table if not exists public.site_navigation_items (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  group_name text not null default 'primary',
  label text not null default '',
  href text not null default '',
  target_blank boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, group_name, label)
);

create table if not exists public.site_hero_slides (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  title text not null default '',
  subtitle text not null default '',
  excerpt text not null default '',
  label text not null default '',
  cta_label text not null default '',
  cta_href text not null default '',
  media_url text not null default '',
  media_alt text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, slug)
);

create table if not exists public.site_news (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  category_name text not null default '',
  featured boolean not null default false,
  title text not null default '',
  subtitle text not null default '',
  excerpt text not null default '',
  body text not null default '',
  media_url text not null default '',
  media_alt text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  seo_image_url text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, slug)
);

create table if not exists public.site_branches (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  title text not null default '',
  subtitle text not null default '',
  excerpt text not null default '',
  body text not null default '',
  icon_name text not null default '',
  meta_label text not null default '',
  cta_label text not null default '',
  cta_href text not null default '',
  media_url text not null default '',
  media_alt text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, slug)
);

create table if not exists public.site_fixture_groups (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  title text not null default '',
  tab_label text not null default '',
  season_label text not null default '',
  body text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, slug)
);

create table if not exists public.site_standings_groups (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  title text not null default '',
  tab_label text not null default '',
  season_label text not null default '',
  body text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, slug)
);

create table if not exists public.site_sponsors (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  title text not null default '',
  website_url text not null default '',
  media_url text not null default '',
  media_alt text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, slug)
);

create table if not exists public.site_page_blocks (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('tr', 'en')),
  page_slug text not null check (page_slug in ('home', 'about', 'branches', 'media', 'contact')),
  slug text not null,
  block_key text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  title text not null default '',
  subtitle text not null default '',
  excerpt text not null default '',
  body text not null default '',
  cta_label text not null default '',
  cta_href text not null default '',
  media_url text not null default '',
  media_alt text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  seo_image_url text not null default '',
  payload jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (locale, page_slug, slug)
);

create index if not exists site_settings_published_idx
  on public.site_settings (locale, status, sort_order, published_at desc);
create index if not exists site_navigation_items_published_idx
  on public.site_navigation_items (locale, group_name, status, sort_order);
create index if not exists site_hero_slides_published_idx
  on public.site_hero_slides (locale, status, sort_order, published_at desc);
create index if not exists site_news_published_idx
  on public.site_news (locale, status, featured desc, sort_order, published_at desc);
create index if not exists site_branches_published_idx
  on public.site_branches (locale, status, sort_order);
create index if not exists site_fixture_groups_published_idx
  on public.site_fixture_groups (locale, status, sort_order);
create index if not exists site_standings_groups_published_idx
  on public.site_standings_groups (locale, status, sort_order);
create index if not exists site_sponsors_published_idx
  on public.site_sponsors (locale, status, sort_order);
create index if not exists site_page_blocks_published_idx
  on public.site_page_blocks (locale, page_slug, status, sort_order);

drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at
before update on public.site_settings
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_navigation_items_updated_at on public.site_navigation_items;
create trigger site_navigation_items_updated_at
before update on public.site_navigation_items
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_hero_slides_updated_at on public.site_hero_slides;
create trigger site_hero_slides_updated_at
before update on public.site_hero_slides
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_news_updated_at on public.site_news;
create trigger site_news_updated_at
before update on public.site_news
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_branches_updated_at on public.site_branches;
create trigger site_branches_updated_at
before update on public.site_branches
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_fixture_groups_updated_at on public.site_fixture_groups;
create trigger site_fixture_groups_updated_at
before update on public.site_fixture_groups
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_standings_groups_updated_at on public.site_standings_groups;
create trigger site_standings_groups_updated_at
before update on public.site_standings_groups
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_sponsors_updated_at on public.site_sponsors;
create trigger site_sponsors_updated_at
before update on public.site_sponsors
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists site_page_blocks_updated_at on public.site_page_blocks;
create trigger site_page_blocks_updated_at
before update on public.site_page_blocks
for each row execute procedure public.akdm_touch_updated_at();

grant usage on schema public to anon, authenticated;
grant select on table
  public.site_settings,
  public.site_navigation_items,
  public.site_hero_slides,
  public.site_news,
  public.site_branches,
  public.site_fixture_groups,
  public.site_standings_groups,
  public.site_sponsors,
  public.site_page_blocks
to anon, authenticated;

alter table public.site_settings enable row level security;
alter table public.site_navigation_items enable row level security;
alter table public.site_hero_slides enable row level security;
alter table public.site_news enable row level security;
alter table public.site_branches enable row level security;
alter table public.site_fixture_groups enable row level security;
alter table public.site_standings_groups enable row level security;
alter table public.site_sponsors enable row level security;
alter table public.site_page_blocks enable row level security;

drop policy if exists "Published site_settings are public" on public.site_settings;
create policy "Published site_settings are public"
on public.site_settings
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published navigation is public" on public.site_navigation_items;
create policy "Published navigation is public"
on public.site_navigation_items
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published hero slides are public" on public.site_hero_slides;
create policy "Published hero slides are public"
on public.site_hero_slides
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published news is public" on public.site_news;
create policy "Published news is public"
on public.site_news
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published branches are public" on public.site_branches;
create policy "Published branches are public"
on public.site_branches
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published fixture groups are public" on public.site_fixture_groups;
create policy "Published fixture groups are public"
on public.site_fixture_groups
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published standings are public" on public.site_standings_groups;
create policy "Published standings are public"
on public.site_standings_groups
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published sponsors are public" on public.site_sponsors;
create policy "Published sponsors are public"
on public.site_sponsors
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

drop policy if exists "Published page blocks are public" on public.site_page_blocks;
create policy "Published page blocks are public"
on public.site_page_blocks
for select
to anon, authenticated
using (status = 'published' and (published_at is null or published_at <= timezone('utc', now())));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'website-media',
  'website-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read website media" on storage.objects;
create policy "Public read website media"
on storage.objects
for select
to public
using (bucket_id = 'website-media');
