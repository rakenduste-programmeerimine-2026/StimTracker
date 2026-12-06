-- The Add page shows favorites as one row of buttons, at most 12
-- (MAX_FAVORITES in src/lib/favorites/types.ts). The app checks this first;
-- the database makes sure a request that skips the app cannot store more.
--
-- Two inserts at the same moment could both count 11 and both pass, so the
-- check takes a lock for that user until the transaction ends.

create function public.check_favorites_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  owner uuid := coalesce(auth.uid(), new.user_id);
begin
  perform pg_advisory_xact_lock(hashtextextended('favorites:' || owner::text, 0));

  if (select count(*) from public.favorites where user_id = owner) >= 12 then
    raise exception 'a user can have at most 12 favorites'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger favorites_check_limit
  before insert on public.favorites
  for each row execute function public.check_favorites_limit();
