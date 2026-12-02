-- New functions can be executed by everyone (PUBLIC), and Supabase also
-- grants anon execute on functions in public by default. Only a signed-in
-- user may delete their account, so everyone else is shut out here.

revoke all on function public.delete_my_account() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;
