# StimTracki andmebaas (Supabase)

Omanik: Olaf (andmebaas ja kvaliteet). Skeemi muudatused tulevad **ainult** uue migratsioonina kaustas `supabase/migrations/` ja käivad läbi PR-i. Supabase'i dashboardis tabeleid käsitsi ei looda ega muudeta.

## Ühendus

```env
NEXT_PUBLIC_SUPABASE_URL=https://<projekt>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

- Kasuta ainult publishable võtit. **Secret / service_role võtit ei pane keegi koodi ega `.env.local`-i.**
- Kliendid tehakse `@supabase/ssr` abil (`createBrowserClient` / `createServerClient`).

## TypeScripti tüübid

`src/types/database.types.ts` on **genereeritud** hostitud andmebaasist — käsitsi seda ei muudeta. Anna tüüp kliendile, siis kontrollib `npm run typecheck` veergude nimesid ja tüüpe:

```ts
import { createServerClient } from '@supabase/ssr';
import type { Database } from '@/types/database.types';

const supabase = createServerClient<Database>(url, key, { cookies });

type IntakeRow = Database['public']['Tables']['intakes']['Row'];
type NewIntakeRow = Database['public']['Tables']['intakes']['Insert'];
type SettingsRow = Database['public']['Tables']['user_settings']['Row'];
```

`substance` on tüübis `string` (andmebaasis on see `text` + piirang). Kitsenda see `isSubstance()` abil (`src/lib/intake/substances.ts`).

Uuesti genereerimine **pärast iga uut migratsiooni**, kui see on hostitud andmebaasi rakendatud (vajab `npx supabase link`-i, seega teeb seda Olaf):

```bash
npx supabase db push --remote
npm run db:types
```

## Mudel

```
auth.users 1─* intakes
auth.users 1─1 user_settings   (rida võib puududa = limiite pole)
auth.users 1─* favorites       (0–12 lemmiktoodet)
```

### `intakes`

Üks rida = üks tarbimine (tass kohvi, üks snus jne).

| Veerg | Tüüp | Märkus |
| --- | --- | --- |
| id | uuid | genereeritakse ise |
| user_id | uuid | täidetakse ise (`auth.uid()`); kliendi väärtust eiratakse |
| substance | text | `caffeine` \| `nicotine` |
| amount_mg | numeric | > 0; kofeiin ≤ 1000, nikotiin ≤ 100 (samad piirid mis vormis) |
| taken_at | timestamptz | millal tarbiti; vaikimisi `now()`; ei tohi olla üle minuti tulevikus |
| label | text | 1–60 märki, ilma reavahetuste ja muude juhtmärkideta, nt „Espresso“ |
| created_at | timestamptz | määrab andmebaas; kliendi väärtust eiratakse |

Rakenduse tüüp `Intake` (`src/lib/intake/types.ts`) on sama kuju camelCase'is: `amount_mg` → `amountMg`, `taken_at` → `takenAt`. Teisendus mõlemas suunas on failis `src/lib/intake/rows.ts`, mille rea tüübid tulevad genereeritud failist.

### `user_settings`

Kasutaja seaded, üks rida kasutaja kohta. Praegu ainult valikulised päevalimiidid. **Rida võib puududa** — siis limiite pole. Ridu ei looda registreerumisel; rakendus salvestab upsert'iga.

| Veerg | Tüüp | Märkus |
| --- | --- | --- |
| user_id | uuid | PK; täidetakse ise (`auth.uid()`); kliendi väärtust eiratakse, omanik ei muutu |
| caffeine_limit_mg | numeric \| null | päevalimiit; `null` = pole; muidu 1–2000 |
| nicotine_limit_mg | numeric \| null | päevalimiit; `null` = pole; muidu 1–200 |
| updated_at | timestamptz | määrab andmebaas |

### `favorites`

Lemmiktooted, mida kasutaja lisab tihti (nt „Monster“ 160 mg). Lisa lehel lisab üks vajutus selle tarbimisena praeguse ajaga.

| Veerg | Tüüp | Märkus |
| --- | --- | --- |
| id | uuid | genereeritakse ise |
| user_id | uuid | täidetakse ise (`auth.uid()`); kliendi väärtust eiratakse |
| substance | text | `caffeine` \| `nicotine` |
| label | text | 1–60 märki, ilma reavahetuste ja muude juhtmärkideta |
| amount_mg | numeric | samad piirid mis `intakes`: > 0; kofeiin ≤ 1000, nikotiin ≤ 100 |
| created_at | timestamptz | määrab andmebaas; lemmikud näidatakse vanimast uuemani |

- **Sama toode ainult üks kord:** aine + kogus + nimetus, kus nimetust võrreldakse ilma suurtähtede ja ümbritsevate tühikuteta („Monster“ = „ monster “). Teine lisamine annab vea `23505`. Sama nimi teise kogusega on teine toode.
- **Kuni 12 lemmikut** kasutaja kohta (`MAX_FAVORITES` failis `src/lib/favorites/types.ts`). 13. lisamine annab vea `23514`. Rakendus kontrollib seda enne ise; andmebaas kaitseb päringute eest, mis rakendusest mööda lähevad.

Rakenduse tüüp `Favorite` (`src/lib/favorites/types.ts`) on sama kuju camelCase'is; teisendus on failis `src/lib/favorites/rows.ts`.

## Õigused (RLS)

| Tabel | Kes | Mida saab |
| --- | --- | --- |
| kõik | sisselogimata (`anon`) | mitte midagi (viga `42501`) |
| intakes | sisseloginud kasutaja | loeb, lisab ja kustutab **ainult enda** ridu; muuta ei saa (`42501`) — vale rida kustutatakse ja lisatakse uuesti |
| user_settings | sisseloginud kasutaja | loeb, loob ja muudab **ainult enda** rida; kustutada ei saa (`42501`) — limiidi eemaldamiseks pane see `null`-iks |
| favorites | sisseloginud kasutaja | loeb, lisab ja kustutab **ainult enda** lemmikuid; muuta ei saa (`42501`) — vale lemmik kustutatakse ja lisatakse uuesti |
| konto | sisseloginud kasutaja | kustutab **ainult enda** konto koos kõigi andmetega funktsiooniga `delete_my_account()`; `anon` ei saa seda kutsuda (`42501`) |

RLS-i ei pea koodis üle kontrollima: võõrad read lihtsalt ei tule päringus kaasa ja võõra rea kustutamine ei mõjuta midagi.

Test `05_rls_everywhere` kontrollib, et igal `public` skeemi tabelil on RLS sees ja `anon`-il pole ühelegi tabelile õigusi. Uus tabel ilma RLS-ita paneb CI punaseks.

## Konto kustutamine

Rakendusel on ainult publishable võti, millega `auth.users` tabelit muuta ei saa. Seepärast teeb seda andmebaasi funktsioon `public.delete_my_account()` (`security definer`). See kustutab ainult kutsuja enda konto — id tuleb sessioonist, mitte argumendist. Tarbimised, seaded ja lemmikud kustuvad kaasa (`on delete cascade`).

```ts
const { error } = await supabase.rpc('delete_my_account');
if (!error) await supabase.auth.signOut(); // sessioon kehtiks muidu kuni aegumiseni
```

Pärast kustutamist on kõik kasutaja andmed läinud; tagasi neid ei saa. Kasutajaliides peab enne küsima kinnitust.

## Vead

| Kood | Millal |
| --- | --- |
| `42501` | pole sisse logitud või tegevus pole lubatud |
| `23514` | piirang ei sobi (aine, kogus, nimetus, tulevikus olev aeg või juba 12 lemmikut) |
| `23505` | see toode on juba lemmikutes |
| `23502` | kohustuslik väli puudub |

Toores andmebaasi viga logitakse serveris, kasutajale näidatakse eestikeelset teadet (vt `intakeDbErrorMessage` failis `src/lib/intake/results.ts`).

## Valmis päringud

```ts
// Tarbimise lisamine (user_id ja created_at täituvad ise)
const { data, error } = await supabase
  .from('intakes')
  .insert({ substance: 'caffeine', amount_mg: 95, taken_at: takenAt.toISOString(), label: 'Kohv' })
  .select()
  .single();

// Tänased tarbimised, uuemad ees
const { data } = await supabase
  .from('intakes')
  .select('id, substance, amount_mg, taken_at, label')
  .gte('taken_at', dayStart.toISOString())
  .lte('taken_at', now.toISOString())
  .order('taken_at', { ascending: false });

// Kustutamine
await supabase.from('intakes').delete().eq('id', intakeId);

// Nädala statistika: sama päring 7 päeva vahemikuga, summad arvutatakse rakenduses

// Päevalimiidid (null → rida puudub, limiite pole)
const { data: settings } = await supabase
  .from('user_settings')
  .select('caffeine_limit_mg, nicotine_limit_mg')
  .maybeSingle();

// Limiitide salvestamine (user_id täitub ise; saada ainult veerud, mida muudad)
await supabase
  .from('user_settings')
  .upsert({ caffeine_limit_mg: 400, nicotine_limit_mg: null }, { onConflict: 'user_id' })
  .select()
  .single();

// Lemmikud, vanimad ees (nupud ei hüppa, kui uus lisandub)
const { data: favorites } = await supabase
  .from('favorites')
  .select('id, substance, label, amount_mg, created_at')
  .order('created_at', { ascending: true });

// Lemmiku lisamine (user_id ja created_at täituvad ise; 23505 = juba olemas, 23514 = 12 täis)
await supabase
  .from('favorites')
  .insert({ substance: 'caffeine', label: 'Monster', amount_mg: 160 })
  .select()
  .single();

// Lemmiku eemaldamine
await supabase.from('favorites').delete().eq('id', favoriteId);
```

**Ajavöönd:** „täna“ algab kasutaja kohalikul keskööl. Server (nt Vercel) töötab UTC-s, seega päeva algust ei arvutata serveris `new Date()` põhjal — see tuleb brauserist (vt `startOfLocalDay` failis `src/lib/intake/today.ts`).

## Kohalik arendus

Vajab Docker Desktopi.

```bash
npx supabase start       # käivitab kohaliku Supabase'i, rakendab migratsioonid ja seed'i
npx supabase test db     # pgTAP testid kaustas supabase/tests/database/
npx supabase db reset    # alustab puhtalt (migratsioonid + seed uuesti)
npx supabase stop
```

`npx supabase start` näitab kohalikku URL-i ja publishable võtit — need lähevad kohaliku arenduse ajal `.env.local`-i.

Seed'i testkasutaja (ainult kohalikus andmebaasis): `test@example.com` / `password123`, koos tänase ja eelmiste päevade tarbimistega ning kofeiini päevalimiidiga 400 mg (nikotiinil limiiti pole) ja kahe lemmikuga („Monster“ ja „Snus“).

## Muudatuse soov

Kui vajad uut veergu, tabelit või päringut: tee issue sildiga `db`, kirjelda mida ja miks.
