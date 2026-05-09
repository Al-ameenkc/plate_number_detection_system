-- Allow detection history without Supabase Auth (env-password login)
alter table public.detection_events
  drop constraint if exists detection_events_user_id_fkey;

alter table public.detection_events
  alter column user_id drop not null;
