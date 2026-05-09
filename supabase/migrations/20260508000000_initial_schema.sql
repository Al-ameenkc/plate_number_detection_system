-- Plate Number Detection System — initial schema
-- Apply in Supabase SQL Editor or via supabase db push

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

-- Registered plates / vehicle registry (demo source of truth)
create table if not exists public.plate_registry (
  id uuid primary key default gen_random_uuid(),
  plate_normalized text not null unique,
  plate_display text not null,
  vehicle_make text,
  vehicle_model text,
  vehicle_color text,
  vehicle_year int,
  owner_name text not null,
  owner_address text,
  owner_phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists plate_registry_owner_idx on public.plate_registry using gin (to_tsvector('simple', coalesce(owner_name, '')));
create index if not exists plate_registry_plate_prefix_idx on public.plate_registry (plate_normalized text_pattern_ops);

-- Detection history
create table if not exists public.detection_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  image_path text,
  raw_model_output jsonb,
  plate_extracted text,
  plate_normalized text,
  match_status text not null check (match_status in ('matched', 'not_found', 'ambiguous', 'error')),
  registry_id uuid references public.plate_registry (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists detection_events_user_idx on public.detection_events (user_id, created_at desc);
create index if not exists detection_events_status_idx on public.detection_events (match_status);
create index if not exists detection_events_plate_idx on public.detection_events (plate_normalized);

-- updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists plate_registry_updated_at on public.plate_registry;
create trigger plate_registry_updated_at
  before update on public.plate_registry
  for each row execute function public.set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    'user'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.plate_registry enable row level security;
alter table public.detection_events enable row level security;

-- Profiles: users read/update own row
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = user_id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Plate registry: all authenticated can read; insert/update/delete for authenticated (demo — tighten with admin role in production)
create policy "plate_registry_select_authenticated"
  on public.plate_registry for select
  to authenticated
  using (true);

create policy "plate_registry_insert_authenticated"
  on public.plate_registry for insert
  to authenticated
  with check (true);

create policy "plate_registry_update_authenticated"
  on public.plate_registry for update
  to authenticated
  using (true)
  with check (true);

create policy "plate_registry_delete_authenticated"
  on public.plate_registry for delete
  to authenticated
  using (true);

-- Detection events: users manage own rows
create policy "detection_events_select_own"
  on public.detection_events for select
  to authenticated
  using (auth.uid() = user_id);

create policy "detection_events_insert_own"
  on public.detection_events for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "detection_events_update_own"
  on public.detection_events for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "detection_events_delete_own"
  on public.detection_events for delete
  to authenticated
  using (auth.uid() = user_id);

-- Storage: bucket for detection images (create bucket "detection-images" as private in Dashboard, or run below)
insert into storage.buckets (id, name, public)
values ('detection-images', 'detection-images', false)
on conflict (id) do nothing;

-- Storage RLS: authenticated users can upload/read/update/delete their own folder user_id/*
create policy "detection_images_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'detection-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "detection_images_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'detection-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "detection_images_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'detection-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "detection_images_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'detection-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
