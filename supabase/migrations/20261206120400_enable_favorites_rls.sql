-- Each user sees and changes only their own favorites. The publishable key is
-- public, so these policies are what actually protects the data.

alter table public.favorites enable row level security;

-- Supabase grants everything on new tables to anon and authenticated by
-- default. Logged-out users get nothing. A favorite is not edited: a wrong
-- one is deleted and added again, so there is no update.
revoke all on public.favorites from anon, authenticated;
grant select, insert, delete on public.favorites to authenticated;

create policy "favorites: read own"
  on public.favorites for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "favorites: add own"
  on public.favorites for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "favorites: delete own"
  on public.favorites for delete
  to authenticated
  using ((select auth.uid()) = user_id);
