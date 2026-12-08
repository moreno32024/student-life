-- Grant table permissions to authenticated role (protected by RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.academic_events to authenticated;
notify pgrst, 'reload schema';
