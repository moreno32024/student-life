-- Security Hardening Migration for Student Life
-- 1. Revoke public/anon/authenticated EXECUTE on trigger functions (Supabase Linter 0028 & 0029)
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_profile_updated_at() from public, anon, authenticated;
revoke execute on function public.set_academic_event_updated_at() from public, anon, authenticated;
revoke execute on function public.set_finance_updated_at() from public, anon, authenticated;

-- 2. Restrict avatars Storage bucket to 5 MB and safe raster image MIME types only
update storage.buckets
set
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'avatars';

-- 3. Prevent tampering with immutable columns (id, email) on public.profiles via direct REST API calls
create or replace function public.protect_profile_immutable_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.id = old.id;
  new.email = old.email;
  return new;
end;
$$;

revoke execute on function public.protect_profile_immutable_fields() from public, anon, authenticated;

drop trigger if exists trg_profiles_protect_immutable on public.profiles;
create trigger trg_profiles_protect_immutable
  before update on public.profiles
  for each row
  execute function public.protect_profile_immutable_fields();
