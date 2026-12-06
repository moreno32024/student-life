-- Enforce unique lowercase email on public.profiles as defense-in-depth
create unique index if not exists profiles_email_lower_idx
  on public.profiles (lower(email));
