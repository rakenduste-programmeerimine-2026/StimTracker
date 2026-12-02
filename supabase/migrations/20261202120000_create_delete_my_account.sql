-- Lets a signed-in user delete their own account. The app only has the
-- publishable key, which cannot touch auth.users, so this function does it
-- with the rights of its owner (security definer). It only ever deletes the
-- caller's own row: the id comes from the session, never from an argument.
-- intakes and user_settings reference auth.users with on delete cascade, so
-- all of the user's data goes with it.
--
-- Called from the app as supabase.rpc('delete_my_account'); the app signs
-- the user out afterwards.

create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null then
    raise exception 'not signed in' using errcode = 'insufficient_privilege';
  end if;

  delete from auth.users where id = caller;
end;
$$;

comment on function public.delete_my_account() is
  'Deletes the calling user''s account and, through on delete cascade, all of their data.';
