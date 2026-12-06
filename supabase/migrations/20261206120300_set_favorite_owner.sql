-- The database decides who owns a new favorite: the logged-in user. Whatever
-- user_id or created_at the client sends is ignored, like for intakes.

create function public.prepare_new_favorite()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- auth.uid() is null only for trusted callers without a session
  -- (seed, migrations, tests run as postgres); they set user_id themselves.
  new.user_id := coalesce(auth.uid(), new.user_id);
  new.created_at := now();
  return new;
end;
$$;

create trigger favorites_prepare_new
  before insert on public.favorites
  for each row execute function public.prepare_new_favorite();
