-- Käivitamine: npx supabase test db   (vajab: Docker ja npx supabase start)
-- Konto kustutamine: public.delete_my_account() kustutab ainult kutsuja enda
-- konto ja (on delete cascade kaudu) tema tarbimised ja seaded.
begin;
select plan(12);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'mari@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'juri@example.com');

-- Andmed lisatakse ilma sessioonita, seega user_id tuleb siit (vt prepare_new_intake).
insert into public.intakes (user_id, substance, amount_mg, label) values
  ('11111111-1111-1111-1111-111111111111', 'caffeine', 95, 'Mari kohv'),
  ('11111111-1111-1111-1111-111111111111', 'nicotine', 3, 'Mari snus'),
  ('22222222-2222-2222-2222-222222222222', 'caffeine', 63, 'Jüri espresso');
insert into public.user_settings (user_id, caffeine_limit_mg) values
  ('11111111-1111-1111-1111-111111111111', 400),
  ('22222222-2222-2222-2222-222222222222', 300);

-- ---------- Funktsioon ise ----------
select ok((select prosecdef from pg_proc where oid = 'public.delete_my_account()'::regprocedure),
          'funktsioon töötab omaniku õigustega (security definer)');
select is((select proconfig from pg_proc where oid = 'public.delete_my_account()'::regprocedure),
          array['search_path=""'], 'search_path on tühi');
select ok(not has_function_privilege('anon', 'public.delete_my_account()', 'execute'),
          'anon ei saa funktsiooni kutsuda');
select ok(has_function_privilege('authenticated', 'public.delete_my_account()', 'execute'),
          'sisseloginud kasutaja saab funktsiooni kutsuda');

-- ---------- Sisselogimata kasutaja ----------
set local role anon;
select throws_ok('select public.delete_my_account()', '42501', null, 'anon ei saa kontot kustutada');
reset role;

-- ---------- Mari kustutab oma konto ----------
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';
select lives_ok('select public.delete_my_account()', 'Mari saab oma konto kustutada');
reset role;

select is((select count(*)::int from auth.users where id = '11111111-1111-1111-1111-111111111111'), 0,
          'Mari konto on kustutatud');
select is((select count(*)::int from public.intakes where user_id = '11111111-1111-1111-1111-111111111111'), 0,
          'Mari tarbimised on kustutatud');
select is((select count(*)::int from public.user_settings where user_id = '11111111-1111-1111-1111-111111111111'), 0,
          'Mari seaded on kustutatud');

-- ---------- Jüri andmed jäävad alles ----------
select is((select count(*)::int from auth.users where id = '22222222-2222-2222-2222-222222222222'), 1,
          'Jüri konto on alles');
select is((select count(*)::int from public.intakes where user_id = '22222222-2222-2222-2222-222222222222'), 1,
          'Jüri tarbimised on alles');
select is((select caffeine_limit_mg from public.user_settings where user_id = '22222222-2222-2222-2222-222222222222'),
          300::numeric, 'Jüri seaded on alles');

select * from finish();
rollback;
