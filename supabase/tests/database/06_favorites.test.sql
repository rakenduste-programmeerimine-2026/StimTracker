-- Käivitamine: npx supabase test db   (vajab: Docker ja npx supabase start)
-- Lemmiktooted: piirangud, üks toode kasutaja kohta, kuni 12 tk ja RLS.
begin;
select plan(24);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'mari@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'juri@example.com');

-- ---------- Piirangud (ilma sessioonita, user_id antakse ise) ----------
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg, label)
     values ('11111111-1111-1111-1111-111111111111', 'alkohol', 10, 'Õlu') $$,
  '23514', null, 'tundmatu aine ei sobi'
);
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg, label)
     values ('11111111-1111-1111-1111-111111111111', 'caffeine', 0, 'Kohv') $$,
  '23514', null, 'kogus peab olema üle nulli'
);
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg, label)
     values ('11111111-1111-1111-1111-111111111111', 'caffeine', 1001, 'Kohv') $$,
  '23514', null, 'kofeiin üle 1000 mg ei sobi'
);
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg, label)
     values ('11111111-1111-1111-1111-111111111111', 'nicotine', 101, 'Snus') $$,
  '23514', null, 'nikotiin üle 100 mg ei sobi'
);
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg, label)
     values ('11111111-1111-1111-1111-111111111111', 'caffeine', 95, '   ') $$,
  '23514', null, 'tühja nimetusega lemmikut ei saa lisada'
);
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg, label)
     values ('11111111-1111-1111-1111-111111111111', 'caffeine', 95, repeat('a', 61)) $$,
  '23514', null, 'üle 60 märgi pikka nimetust ei saa lisada'
);
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg, label)
     values ('11111111-1111-1111-1111-111111111111', 'caffeine', 95, E'Kohv\nkoorega') $$,
  '23514', null, 'reavahetusega nimetust ei saa lisada'
);
select throws_ok(
  $$ insert into public.favorites (user_id, substance, amount_mg)
     values ('11111111-1111-1111-1111-111111111111', 'caffeine', 95) $$,
  '23502', null, 'nimetus on kohustuslik'
);

-- ---------- Sisselogimata kasutaja ei saa midagi ----------
set local role anon;
select throws_ok('select * from public.favorites', '42501', null, 'anon ei saa lemmikuid lugeda');
select throws_ok(
  $$ insert into public.favorites (substance, amount_mg, label) values ('caffeine', 160, 'Monster') $$,
  '42501', null, 'anon ei saa lemmikut lisada'
);
reset role;

-- ---------- Mari ----------
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';

insert into public.favorites (substance, amount_mg, label) values ('caffeine', 160, 'Monster');
insert into public.favorites (substance, amount_mg, label) values ('nicotine', 27, 'Garant Extreme');

select is((select count(*)::int from public.favorites), 2, 'Mari saab lemmikuid lisada ja näeb neid');
select is((select user_id from public.favorites where label = 'Monster'), '11111111-1111-1111-1111-111111111111'::uuid,
          'user_id täidetakse automaatselt');

-- Mari üritab lisada Jüri nimel: andmebaas paneb omanikuks ikkagi Mari
insert into public.favorites (user_id, substance, amount_mg, label)
values ('22222222-2222-2222-2222-222222222222', 'caffeine', 63, 'Espresso');
select is((select user_id from public.favorites where label = 'Espresso'), '11111111-1111-1111-1111-111111111111'::uuid,
          'kliendi saadetud user_id-d eiratakse');

-- Sama toode teist korda, ka teistsuguste suurtähtede ja tühikutega
select throws_ok(
  $$ insert into public.favorites (substance, amount_mg, label) values ('caffeine', 160, ' monster ') $$,
  '23505', null, 'sama toodet ei saa teist korda lisada'
);
select lives_ok(
  $$ insert into public.favorites (substance, amount_mg, label) values ('caffeine', 80, 'Monster') $$,
  'sama nimi teise kogusega on teine toode'
);

select throws_ok('update public.favorites set amount_mg = 1', '42501', null, 'lemmikut muuta ei saa');

-- ---------- Jüri ----------
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222"}';

select is((select count(*)::int from public.favorites), 0, 'Jüri ei näe Mari lemmikuid');
select lives_ok('delete from public.favorites', 'Jüri kustutamine ei anna viga');
select lives_ok(
  $$ insert into public.favorites (substance, amount_mg, label) values ('caffeine', 160, 'Monster') $$,
  'Jüri saab lisada sama toote, mis Maril on'
);

-- ---------- Tagasi Mari juurde ----------
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';

select is((select count(*)::int from public.favorites), 4, 'Jüri kustutamine ei puudutanud Mari lemmikuid');

delete from public.favorites where label = 'Espresso';
select is((select count(*)::int from public.favorites), 3, 'Mari saab enda lemmikut kustutada');

-- ---------- Kuni 12 lemmikut ----------
insert into public.favorites (substance, amount_mg, label)
select 'caffeine', n, 'Kohv ' || n from generate_series(1, 9) as n;
select is((select count(*)::int from public.favorites), 12, 'Maril on 12 lemmikut');
select throws_ok(
  $$ insert into public.favorites (substance, amount_mg, label) values ('nicotine', 3, 'Snus') $$,
  '23514', null, '13. lemmikut ei saa lisada'
);

reset role;

-- ---------- Konto kustutamisel kaovad ka lemmikud ----------
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
select is((select count(*)::int from public.favorites where user_id = '11111111-1111-1111-1111-111111111111'), 0,
          'kustutatud konto lemmikud kaovad');

select * from finish();
rollback;
