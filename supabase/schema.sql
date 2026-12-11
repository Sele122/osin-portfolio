-- Osin Great Portfolio + CMS Schema & Row-Level Security (RLS)
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor).

-- 1. Media assets metadata
create table if not exists public.media_assets (
  id text primary key,
  name text not null,
  url text not null,
  storage_path text,
  folder text not null default 'Unsorted' check (folder in ('Projects', 'Playground', 'Profile', 'Unsorted')),
  mime text not null,
  width integer not null default 0,
  height integer not null default 0,
  bytes integer,
  created_at timestamptz not null default now()
);

-- 2. Projects / Case studies
create table if not exists public.projects (
  id text primary key,
  title text not null,
  category text not null default 'design' check (category in ('design', 'business', 'software', 'community', 'collaboration')),
  status text not null default 'Draft' check (status in ('Published', 'Draft')),
  featured boolean not null default false,
  sample boolean not null default false,
  summary text not null default '',
  background text not null default '',
  objective text not null default '',
  role text not null default '',
  contribution text not null default '',
  process text not null default '',
  outcome text not null default '',
  tools text not null default '',
  links jsonb not null default '[]'::jsonb,
  cover_asset_id text references public.media_assets(id) on delete set null,
  gallery_asset_ids jsonb not null default '[]'::jsonb,
  artwork text not null default 'form',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 3. Playground experiments
create table if not exists public.experiments (
  id text primary key,
  title text not null,
  category text not null default 'Personal build',
  status text not null default 'Exploring' check (status in ('Exploring', 'In Progress', 'Completed')),
  summary text not null default '',
  notes text not null default '',
  tools text not null default '',
  links jsonb not null default '[]'::jsonb,
  image_asset_ids jsonb not null default '[]'::jsonb,
  sample boolean not null default false,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 4. Single-row profile configuration
create table if not exists public.site_profile (
  id text primary key default 'default',
  name text not null default 'Osin Great',
  introduction text not null default '',
  biography text not null default '',
  photo_asset_id text references public.media_assets(id) on delete set null,
  interests text not null default '',
  skills text not null default '',
  email text not null default '',
  socials jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. Single-row website settings
create table if not exists public.site_settings (
  id text primary key default 'default',
  headline text not null default '',
  intro text not null default '',
  email text not null default '',
  footer text not null default '',
  socials jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security on all tables
alter table public.media_assets enable row level security;
alter table public.projects enable row level security;
alter table public.experiments enable row level security;
alter table public.site_profile enable row level security;
alter table public.site_settings enable row level security;

-- Public read policies (drafts stay hidden from anonymous visitors)
create policy "Public can read published projects"
  on public.projects for select
  to anon, authenticated
  using (status = 'Published');

create policy "Public can read experiments"
  on public.experiments for select
  to anon, authenticated
  using (true);

create policy "Public can read media assets"
  on public.media_assets for select
  to anon, authenticated
  using (true);

create policy "Public can read site profile"
  on public.site_profile for select
  to anon, authenticated
  using (true);

create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

-- Authenticated admin full-access policies
-- IMPORTANT: Disable public user signups in Supabase Auth -> Providers -> Email
-- so only your invited/created admin user can authenticate.
create policy "Admin full access to projects"
  on public.projects for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access to experiments"
  on public.experiments for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access to media_assets"
  on public.media_assets for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access to site_profile"
  on public.site_profile for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access to site_settings"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);

-- Table grants are separate from RLS policies and are required for API access.
grant select on table
  public.media_assets,
  public.projects,
  public.experiments,
  public.site_profile,
  public.site_settings
to anon, authenticated;

grant insert, update, delete on table
  public.media_assets,
  public.projects,
  public.experiments,
  public.site_profile,
  public.site_settings
to authenticated;

-- Storage bucket for uploaded portfolio media
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

create policy "Public can view portfolio media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

create policy "Admin can upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media');

create policy "Admin can update portfolio media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media');

create policy "Admin can delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media');
