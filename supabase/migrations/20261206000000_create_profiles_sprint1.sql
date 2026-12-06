-- Sprint 1: Student Life profiles table, RLS, and auth trigger
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  program text not null,
  semester int2 not null check (semester >= 1 and semester <= 10),
  avatar_id text not null default 'avatar_1',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Students can view own profile" on public.profiles;
create policy "Students can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Students can insert own profile" on public.profiles;
create policy "Students can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Students can update own profile" on public.profiles;
create policy "Students can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function public.set_profile_updated_at()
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

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_profile_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_semester int2;
begin
  begin
    v_semester := coalesce((new.raw_user_meta_data->>'semester')::int2, 1);
  exception when others then
    v_semester := 1;
  end;

  if v_semester < 1 or v_semester > 10 then
    v_semester := 1;
  end if;

  insert into public.profiles (id, full_name, email, program, semester, avatar_id)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'Estudiante'),
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data->>'program'), ''), 'Sin definir'),
    v_semester,
    coalesce(nullif(trim(new.raw_user_meta_data->>'avatar_id'), ''), 'avatar_1')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
