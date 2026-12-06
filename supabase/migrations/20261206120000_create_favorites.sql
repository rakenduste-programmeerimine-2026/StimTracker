-- Favorite products: what a user logs often, e.g. "Monster" 160 mg. One tap
-- on the Add page logs it as an intake. Mirrors the Favorite type in
-- src/lib/favorites/types.ts (snake_case columns).

create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  substance text not null,
  label text not null,
  amount_mg numeric not null,
  created_at timestamptz not null default now()
);

comment on table public.favorites is 'A product the user logs often; one tap adds it as an intake.';
comment on column public.favorites.amount_mg is 'Amount in milligrams, with the same limits as intakes.amount_mg.';
comment on column public.favorites.label is 'What it is, e.g. "Monster" or "Garant Extreme".';
