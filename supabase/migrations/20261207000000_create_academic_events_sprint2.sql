-- Sprint 2: Organización Académica (HU-04 a HU-08)
create table if not exists public.academic_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 3),
  description text,
  subject text,
  event_type text not null default 'tarea' check (event_type in ('tarea', 'clase', 'examen')),
  priority text not null default 'media' check (priority in ('alta', 'media', 'baja')),
  due_date timestamptz not null,
  is_completed boolean not null default false,
  reminder_enabled boolean not null default false,
  reminder_offset_minutes int4 not null default 60 check (reminder_offset_minutes in (0, 15, 60, 1440)),
  notification_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_academic_events_user_due_date
  on public.academic_events (user_id, due_date);

create index if not exists idx_academic_events_user_completed
  on public.academic_events (user_id, is_completed);

alter table public.academic_events enable row level security;

drop policy if exists "Students can view own academic events" on public.academic_events;
create policy "Students can view own academic events"
  on public.academic_events
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert own academic events" on public.academic_events;
create policy "Students can insert own academic events"
  on public.academic_events
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can update own academic events" on public.academic_events;
create policy "Students can update own academic events"
  on public.academic_events
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can delete own academic events" on public.academic_events;
create policy "Students can delete own academic events"
  on public.academic_events
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.set_academic_event_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_academic_events_updated_at on public.academic_events;
create trigger trg_academic_events_updated_at
  before update on public.academic_events
  for each row
  execute function public.set_academic_event_updated_at();
