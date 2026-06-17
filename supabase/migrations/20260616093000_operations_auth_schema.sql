create extension if not exists pgcrypto;

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  slug text not null default '',
  name text not null default '',
  location text not null default '',
  logo_url text not null default '',
  notes text not null default '',
  status text not null default 'active' check (status in ('active', 'inactive', 'archived')),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists clubs_legacy_idx
  on public.clubs (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create unique index if not exists clubs_slug_idx
  on public.clubs (slug)
  where slug <> '';

create table if not exists public.program_categories (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  club_id uuid references public.clubs(id) on delete set null,
  slug text not null default '',
  name text not null default '',
  branch_name text not null default '',
  description text not null default '',
  color_hex text not null default '',
  season_label text not null default '',
  status text not null default 'active' check (status in ('active', 'inactive', 'archived')),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists program_categories_legacy_idx
  on public.program_categories (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists program_categories_club_id_idx
  on public.program_categories (club_id);

create index if not exists program_categories_branch_idx
  on public.program_categories (branch_name, season_label, is_active);

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  club_id uuid references public.clubs(id) on delete set null,
  full_name text not null default '',
  email text not null default '',
  phone text not null default '',
  role_title text not null default '',
  salary numeric(12,2),
  season_label text not null default '',
  notes text not null default '',
  status text not null default 'active' check (status in ('active', 'inactive', 'archived')),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists staff_legacy_idx
  on public.staff (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists staff_club_id_idx
  on public.staff (club_id);

create index if not exists staff_status_idx
  on public.staff (season_label, is_active, role_title);

create table if not exists public.athletes (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  club_id uuid references public.clubs(id) on delete set null,
  program_category_id uuid references public.program_categories(id) on delete set null,
  full_name text not null default '',
  email text not null default '',
  phone text not null default '',
  guardian_name text not null default '',
  guardian_phone text not null default '',
  birth_date date,
  gender text not null default '' check (gender in ('', 'erkek', 'kadin', 'diger')),
  season_label text not null default '',
  status text not null default 'active' check (status in ('active', 'inactive', 'archived')),
  notes text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists athletes_legacy_idx
  on public.athletes (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists athletes_club_id_idx
  on public.athletes (club_id);

create index if not exists athletes_program_category_id_idx
  on public.athletes (program_category_id);

create index if not exists athletes_status_idx
  on public.athletes (season_label, is_active, status);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  role text not null default 'sporcu' check (role in ('admin', 'antrenor', 'sporcu')),
  finance_access text not null default 'none' check (finance_access in ('none', 'read', 'write')),
  staff_id uuid references public.staff(id) on delete set null,
  athlete_id uuid references public.athletes(id) on delete set null,
  locale text not null default 'tr' check (locale in ('tr', 'en')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists profiles_staff_id_unique
  on public.profiles (staff_id)
  where staff_id is not null;

create unique index if not exists profiles_athlete_id_unique
  on public.profiles (athlete_id)
  where athlete_id is not null;

create index if not exists profiles_role_idx
  on public.profiles (role, finance_access);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  club_id uuid references public.clubs(id) on delete set null,
  program_category_id uuid references public.program_categories(id) on delete set null,
  coach_staff_id uuid references public.staff(id) on delete set null,
  slug text not null default '',
  title text not null default '',
  branch_name text not null default '',
  days_text text not null default '',
  start_date date,
  end_date date,
  start_time time,
  end_time time,
  capacity integer,
  season_label text not null default '',
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  notes text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists lessons_legacy_idx
  on public.lessons (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists lessons_club_id_idx
  on public.lessons (club_id);

create index if not exists lessons_program_category_id_idx
  on public.lessons (program_category_id);

create index if not exists lessons_coach_staff_id_idx
  on public.lessons (coach_staff_id);

create index if not exists lessons_schedule_idx
  on public.lessons (season_label, status, start_date, is_active);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  lesson_id uuid references public.lessons(id) on delete cascade,
  coach_staff_id uuid references public.staff(id) on delete set null,
  title text not null default '',
  session_date date,
  start_time time,
  end_time time,
  location text not null default '',
  season_label text not null default '',
  status text not null default 'planned' check (status in ('planned', 'completed', 'cancelled')),
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists sessions_legacy_idx
  on public.sessions (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists sessions_lesson_id_idx
  on public.sessions (lesson_id);

create index if not exists sessions_coach_staff_id_idx
  on public.sessions (coach_staff_id);

create index if not exists sessions_schedule_idx
  on public.sessions (season_label, session_date, status);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  session_id uuid references public.sessions(id) on delete cascade,
  athlete_id uuid references public.athletes(id) on delete cascade,
  attendance_status text not null default 'present' check (attendance_status in ('present', 'absent', 'late', 'excused')),
  note text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
  recorded_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists attendance_legacy_idx
  on public.attendance (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create unique index if not exists attendance_session_athlete_unique
  on public.attendance (session_id, athlete_id);

create index if not exists attendance_athlete_id_idx
  on public.attendance (athlete_id);

create index if not exists attendance_recorded_by_idx
  on public.attendance (recorded_by);

create table if not exists public.fee_items (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  athlete_id uuid references public.athletes(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null default '',
  description text not null default '',
  amount numeric(12,2) not null default 0,
  currency text not null default 'TRY',
  due_date date,
  season_label text not null default '',
  status text not null default 'open' check (status in ('open', 'partial', 'paid', 'cancelled')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists fee_items_legacy_idx
  on public.fee_items (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists fee_items_athlete_id_idx
  on public.fee_items (athlete_id);

create index if not exists fee_items_lesson_id_idx
  on public.fee_items (lesson_id);

create index if not exists fee_items_status_idx
  on public.fee_items (season_label, status, due_date);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  athlete_id uuid references public.athletes(id) on delete cascade,
  fee_item_id uuid references public.fee_items(id) on delete set null,
  club_id uuid references public.clubs(id) on delete set null,
  amount numeric(12,2) not null default 0,
  currency text not null default 'TRY',
  payment_date date,
  payment_month text not null default '',
  payment_method text not null default '',
  total_due numeric(12,2) not null default 0,
  notes text not null default '',
  season_label text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists payments_legacy_idx
  on public.payments (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists payments_athlete_id_idx
  on public.payments (athlete_id);

create index if not exists payments_fee_item_id_idx
  on public.payments (fee_item_id);

create index if not exists payments_club_id_idx
  on public.payments (club_id);

create index if not exists payments_season_idx
  on public.payments (season_label, payment_date, payment_month);

create table if not exists public.revenues (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  club_id uuid references public.clubs(id) on delete set null,
  title text not null default '',
  description text not null default '',
  amount numeric(12,2) not null default 0,
  currency text not null default 'TRY',
  revenue_type text not null default '',
  revenue_date date,
  season_label text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists revenues_legacy_idx
  on public.revenues (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists revenues_club_id_idx
  on public.revenues (club_id);

create index if not exists revenues_season_idx
  on public.revenues (season_label, revenue_date);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  legacy_source text not null default '',
  legacy_id text not null default '',
  club_id uuid references public.clubs(id) on delete set null,
  staff_id uuid references public.staff(id) on delete set null,
  title text not null default '',
  description text not null default '',
  amount numeric(12,2) not null default 0,
  currency text not null default 'TRY',
  expense_type text not null default '',
  expense_date date,
  season_label text not null default '',
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists expenses_legacy_idx
  on public.expenses (legacy_source, legacy_id)
  where legacy_source <> '' and legacy_id <> '';

create index if not exists expenses_club_id_idx
  on public.expenses (club_id);

create index if not exists expenses_staff_id_idx
  on public.expenses (staff_id);

create index if not exists expenses_season_idx
  on public.expenses (season_label, expense_date);

create table if not exists public.legacy_import_map (
  id uuid primary key default gen_random_uuid(),
  source_table text not null,
  source_id text not null,
  target_table text not null,
  target_id uuid not null,
  checksum text not null default '',
  payload jsonb not null default '{}'::jsonb,
  imported_at timestamptz not null default timezone('utc', now()),
  unique (source_table, source_id, target_table)
);

create index if not exists legacy_import_target_idx
  on public.legacy_import_map (target_table, target_id);

drop trigger if exists clubs_updated_at on public.clubs;
create trigger clubs_updated_at
before update on public.clubs
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists program_categories_updated_at on public.program_categories;
create trigger program_categories_updated_at
before update on public.program_categories
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists staff_updated_at on public.staff;
create trigger staff_updated_at
before update on public.staff
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists athletes_updated_at on public.athletes;
create trigger athletes_updated_at
before update on public.athletes
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists lessons_updated_at on public.lessons;
create trigger lessons_updated_at
before update on public.lessons
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists sessions_updated_at on public.sessions;
create trigger sessions_updated_at
before update on public.sessions
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists attendance_updated_at on public.attendance;
create trigger attendance_updated_at
before update on public.attendance
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists fee_items_updated_at on public.fee_items;
create trigger fee_items_updated_at
before update on public.fee_items
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists payments_updated_at on public.payments;
create trigger payments_updated_at
before update on public.payments
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists revenues_updated_at on public.revenues;
create trigger revenues_updated_at
before update on public.revenues
for each row execute procedure public.akdm_touch_updated_at();

drop trigger if exists expenses_updated_at on public.expenses;
create trigger expenses_updated_at
before update on public.expenses
for each row execute procedure public.akdm_touch_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_role text;
  normalized_finance text;
  normalized_locale text;
begin
  normalized_role := lower(coalesce(new.raw_user_meta_data->>'role', 'sporcu'));
  normalized_finance := lower(coalesce(new.raw_user_meta_data->>'finance_access', 'none'));
  normalized_locale := lower(coalesce(new.raw_user_meta_data->>'locale', 'tr'));

  insert into public.profiles (
    id,
    email,
    full_name,
    role,
    finance_access,
    locale
  )
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    case
      when normalized_role in ('admin', 'antrenor', 'sporcu') then normalized_role
      else 'sporcu'
    end,
    case
      when normalized_finance in ('none', 'read', 'write') then normalized_finance
      else 'none'
    end,
    case
      when normalized_locale = 'en' then 'en'
      else 'tr'
    end
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = case
      when public.profiles.full_name = '' then excluded.full_name
      else public.profiles.full_name
    end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

insert into public.profiles (id, email, full_name, role, finance_access, locale)
select
  users.id,
  coalesce(users.email, ''),
  coalesce(
    users.raw_user_meta_data->>'full_name',
    users.raw_user_meta_data->>'name',
    split_part(coalesce(users.email, ''), '@', 1)
  ),
  case
    when lower(coalesce(users.raw_user_meta_data->>'role', 'sporcu')) in ('admin', 'antrenor', 'sporcu')
      then lower(coalesce(users.raw_user_meta_data->>'role', 'sporcu'))
    else 'sporcu'
  end,
  case
    when lower(coalesce(users.raw_user_meta_data->>'finance_access', 'none')) in ('none', 'read', 'write')
      then lower(coalesce(users.raw_user_meta_data->>'finance_access', 'none'))
    else 'none'
  end,
  case
    when lower(coalesce(users.raw_user_meta_data->>'locale', 'tr')) = 'en' then 'en'
    else 'tr'
  end
from auth.users as users
on conflict (id) do nothing;

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = (select auth.uid());
$$;

create or replace function public.current_finance_access()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select finance_access
  from public.profiles
  where id = (select auth.uid());
$$;

create or replace function public.current_staff_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select staff_id
  from public.profiles
  where id = (select auth.uid());
$$;

create or replace function public.current_athlete_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select athlete_id
  from public.profiles
  where id = (select auth.uid());
$$;

create or replace function public.current_athlete_club_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select athletes.club_id
  from public.athletes
  where athletes.id = (select public.current_athlete_id());
$$;

create or replace function public.current_athlete_program_category_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select athletes.program_category_id
  from public.athletes
  where athletes.id = (select public.current_athlete_id());
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select public.current_app_role()) = 'admin', false);
$$;

create or replace function public.can_manage_operations()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select public.current_app_role()) in ('admin', 'antrenor'), false);
$$;

create or replace function public.can_manage_site_content()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select public.current_app_role()) = 'admin', false);
$$;

create or replace function public.can_read_finance()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select public.current_app_role()) in ('admin', 'antrenor')
    and (select public.current_finance_access()) in ('read', 'write'),
    false
  );
$$;

create or replace function public.can_write_finance()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select public.current_app_role()) in ('admin', 'antrenor')
    and (select public.current_finance_access()) = 'write',
    false
  );
$$;

create or replace function public.can_access_program(target_club_id uuid, target_program_category_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select public.can_manage_operations())
    or exists (
      select 1
      from public.athletes
      where athletes.id = (select public.current_athlete_id())
        and (
          (target_program_category_id is not null and athletes.program_category_id = target_program_category_id)
          or (target_club_id is not null and athletes.club_id = target_club_id)
        )
    ),
    false
  );
$$;

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table
  public.clubs,
  public.program_categories,
  public.staff,
  public.athletes,
  public.profiles,
  public.lessons,
  public.sessions,
  public.attendance,
  public.fee_items,
  public.payments,
  public.revenues,
  public.expenses,
  public.legacy_import_map
to authenticated;

grant insert, update, delete on table
  public.site_settings,
  public.site_navigation_items,
  public.site_hero_slides,
  public.site_news,
  public.site_branches,
  public.site_fixture_groups,
  public.site_standings_groups,
  public.site_sponsors,
  public.site_page_blocks
to authenticated;

alter table public.site_settings force row level security;
alter table public.site_navigation_items force row level security;
alter table public.site_hero_slides force row level security;
alter table public.site_news force row level security;
alter table public.site_branches force row level security;
alter table public.site_fixture_groups force row level security;
alter table public.site_standings_groups force row level security;
alter table public.site_sponsors force row level security;
alter table public.site_page_blocks force row level security;

alter table public.clubs enable row level security;
alter table public.clubs force row level security;
alter table public.program_categories enable row level security;
alter table public.program_categories force row level security;
alter table public.staff enable row level security;
alter table public.staff force row level security;
alter table public.athletes enable row level security;
alter table public.athletes force row level security;
alter table public.profiles enable row level security;
alter table public.profiles force row level security;
alter table public.lessons enable row level security;
alter table public.lessons force row level security;
alter table public.sessions enable row level security;
alter table public.sessions force row level security;
alter table public.attendance enable row level security;
alter table public.attendance force row level security;
alter table public.fee_items enable row level security;
alter table public.fee_items force row level security;
alter table public.payments enable row level security;
alter table public.payments force row level security;
alter table public.revenues enable row level security;
alter table public.revenues force row level security;
alter table public.expenses enable row level security;
alter table public.expenses force row level security;
alter table public.legacy_import_map enable row level security;
alter table public.legacy_import_map force row level security;

drop policy if exists "Admins manage site_settings" on public.site_settings;
create policy "Admins manage site_settings"
on public.site_settings
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_navigation_items" on public.site_navigation_items;
create policy "Admins manage site_navigation_items"
on public.site_navigation_items
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_hero_slides" on public.site_hero_slides;
create policy "Admins manage site_hero_slides"
on public.site_hero_slides
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_news" on public.site_news;
create policy "Admins manage site_news"
on public.site_news
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_branches" on public.site_branches;
create policy "Admins manage site_branches"
on public.site_branches
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_fixture_groups" on public.site_fixture_groups;
create policy "Admins manage site_fixture_groups"
on public.site_fixture_groups
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_standings_groups" on public.site_standings_groups;
create policy "Admins manage site_standings_groups"
on public.site_standings_groups
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_sponsors" on public.site_sponsors;
create policy "Admins manage site_sponsors"
on public.site_sponsors
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Admins manage site_page_blocks" on public.site_page_blocks;
create policy "Admins manage site_page_blocks"
on public.site_page_blocks
for all
to authenticated
using ((select public.can_manage_site_content()))
with check ((select public.can_manage_site_content()));

drop policy if exists "Profiles self or admin read" on public.profiles;
create policy "Profiles self or admin read"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Admins update profiles" on public.profiles;
create policy "Admins update profiles"
on public.profiles
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Managers read clubs" on public.clubs;
create policy "Managers read clubs"
on public.clubs
for select
to authenticated
using (
  (select public.can_manage_operations())
  or id = (select public.current_athlete_club_id())
);

drop policy if exists "Managers write clubs" on public.clubs;
create policy "Managers write clubs"
on public.clubs
for all
to authenticated
using ((select public.can_manage_operations()))
with check ((select public.can_manage_operations()));

drop policy if exists "Programs visible by role" on public.program_categories;
create policy "Programs visible by role"
on public.program_categories
for select
to authenticated
using (
  (select public.can_manage_operations())
  or id = (select public.current_athlete_program_category_id())
  or club_id = (select public.current_athlete_club_id())
);

drop policy if exists "Managers write program_categories" on public.program_categories;
create policy "Managers write program_categories"
on public.program_categories
for all
to authenticated
using ((select public.can_manage_operations()))
with check ((select public.can_manage_operations()));

drop policy if exists "Managers read staff" on public.staff;
create policy "Managers read staff"
on public.staff
for select
to authenticated
using ((select public.can_manage_operations()));

drop policy if exists "Admins write staff" on public.staff;
create policy "Admins write staff"
on public.staff
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Athletes self or managers read athletes" on public.athletes;
create policy "Athletes self or managers read athletes"
on public.athletes
for select
to authenticated
using (
  (select public.can_manage_operations())
  or id = (select public.current_athlete_id())
);

drop policy if exists "Managers write athletes" on public.athletes;
create policy "Managers write athletes"
on public.athletes
for all
to authenticated
using ((select public.can_manage_operations()))
with check ((select public.can_manage_operations()));

drop policy if exists "Program aware lessons read" on public.lessons;
create policy "Program aware lessons read"
on public.lessons
for select
to authenticated
using ((select public.can_access_program(club_id, program_category_id)));

drop policy if exists "Managers write lessons" on public.lessons;
create policy "Managers write lessons"
on public.lessons
for all
to authenticated
using ((select public.can_manage_operations()))
with check ((select public.can_manage_operations()));

drop policy if exists "Program aware sessions read" on public.sessions;
create policy "Program aware sessions read"
on public.sessions
for select
to authenticated
using (
  (select public.can_manage_operations())
  or exists (
    select 1
    from public.lessons
    where lessons.id = sessions.lesson_id
      and (select public.can_access_program(lessons.club_id, lessons.program_category_id))
  )
);

drop policy if exists "Managers write sessions" on public.sessions;
create policy "Managers write sessions"
on public.sessions
for all
to authenticated
using ((select public.can_manage_operations()))
with check ((select public.can_manage_operations()));

drop policy if exists "Attendance visible to owner or managers" on public.attendance;
create policy "Attendance visible to owner or managers"
on public.attendance
for select
to authenticated
using (
  (select public.can_manage_operations())
  or athlete_id = (select public.current_athlete_id())
);

drop policy if exists "Managers write attendance" on public.attendance;
create policy "Managers write attendance"
on public.attendance
for all
to authenticated
using ((select public.can_manage_operations()))
with check ((select public.can_manage_operations()));

drop policy if exists "Fee items visible to owner or finance" on public.fee_items;
create policy "Fee items visible to owner or finance"
on public.fee_items
for select
to authenticated
using (
  athlete_id = (select public.current_athlete_id())
  or (select public.can_read_finance())
);

drop policy if exists "Finance writes fee_items" on public.fee_items;
create policy "Finance writes fee_items"
on public.fee_items
for all
to authenticated
using ((select public.can_write_finance()))
with check ((select public.can_write_finance()));

drop policy if exists "Payments visible to owner or finance" on public.payments;
create policy "Payments visible to owner or finance"
on public.payments
for select
to authenticated
using (
  athlete_id = (select public.current_athlete_id())
  or (select public.can_read_finance())
);

drop policy if exists "Finance writes payments" on public.payments;
create policy "Finance writes payments"
on public.payments
for all
to authenticated
using ((select public.can_write_finance()))
with check ((select public.can_write_finance()));

drop policy if exists "Finance reads revenues" on public.revenues;
create policy "Finance reads revenues"
on public.revenues
for select
to authenticated
using ((select public.can_read_finance()));

drop policy if exists "Finance writes revenues" on public.revenues;
create policy "Finance writes revenues"
on public.revenues
for all
to authenticated
using ((select public.can_write_finance()))
with check ((select public.can_write_finance()));

drop policy if exists "Finance reads expenses" on public.expenses;
create policy "Finance reads expenses"
on public.expenses
for select
to authenticated
using ((select public.can_read_finance()));

drop policy if exists "Finance writes expenses" on public.expenses;
create policy "Finance writes expenses"
on public.expenses
for all
to authenticated
using ((select public.can_write_finance()))
with check ((select public.can_write_finance()));

drop policy if exists "Admins manage legacy import map" on public.legacy_import_map;
create policy "Admins manage legacy import map"
on public.legacy_import_map
for all
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'operations-media',
  'operations-media',
  false,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'text/csv'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins manage website media uploads" on storage.objects;
create policy "Admins manage website media uploads"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'website-media'
  and (select public.can_manage_site_content())
);

drop policy if exists "Admins update website media uploads" on storage.objects;
create policy "Admins update website media uploads"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'website-media'
  and (select public.can_manage_site_content())
)
with check (
  bucket_id = 'website-media'
  and (select public.can_manage_site_content())
);

drop policy if exists "Admins delete website media uploads" on storage.objects;
create policy "Admins delete website media uploads"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'website-media'
  and (select public.can_manage_site_content())
);

drop policy if exists "Managers read operations media" on storage.objects;
create policy "Managers read operations media"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'operations-media'
  and ((select public.can_manage_operations()) or (select public.can_read_finance()))
);

drop policy if exists "Managers upload operations media" on storage.objects;
create policy "Managers upload operations media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'operations-media'
  and ((select public.can_manage_operations()) or (select public.can_write_finance()))
);

drop policy if exists "Managers update operations media" on storage.objects;
create policy "Managers update operations media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'operations-media'
  and ((select public.can_manage_operations()) or (select public.can_write_finance()))
)
with check (
  bucket_id = 'operations-media'
  and ((select public.can_manage_operations()) or (select public.can_write_finance()))
);

drop policy if exists "Managers delete operations media" on storage.objects;
create policy "Managers delete operations media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'operations-media'
  and ((select public.can_manage_operations()) or (select public.can_write_finance()))
);
