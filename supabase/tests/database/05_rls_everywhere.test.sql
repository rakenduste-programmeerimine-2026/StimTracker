-- Käivitamine: npx supabase test db   (vajab: Docker ja npx supabase start)
-- Kaitse tuleviku vastu: kui uus migratsioon lisab tabeli ja unustab RLS-i,
-- näeks iga kasutaja kõigi andmeid. Need testid kukuvad siis CI-s läbi.
-- Laienduste (nt pgTAP) objektid jäetakse välja: need pole meie tabelid.
begin;
select plan(3);

select is(
  (select array_agg(c.relname order by c.relname)
     from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity
      and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')),
  null::name[],
  'igal public skeemi tabelil on RLS sees'
);

select is(
  (select array_agg(c.relname order by c.relname)
     from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm')
      and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')
      and (has_table_privilege('anon', c.oid, 'select')
        or has_table_privilege('anon', c.oid, 'insert')
        or has_table_privilege('anon', c.oid, 'update')
        or has_table_privilege('anon', c.oid, 'delete'))),
  null::name[],
  'sisselogimata kasutajal (anon) pole ühelegi tabelile õigusi'
);

select is(
  (select array_agg(tablename || ': ' || policyname order by tablename, policyname)
     from pg_policies
    where schemaname = 'public' and roles <> array['authenticated']::name[]),
  null::text[],
  'kõik poliitikad kehtivad ainult sisseloginud kasutajale'
);

select * from finish();
rollback;
