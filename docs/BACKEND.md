# StimTracki backend

Omanik: Uku (backend ja turvalisus). Siin on kirjas, mida frontend saab serverilt küsida, mida see tagasi annab ja millised reeglid backendis kehtivad. Andmebaasi skeem ja RLS on failis [`docs/DATABASE.md`](DATABASE.md).

## Ülesehitus

```
brauser ──▶ middleware (sessioon + suunamised) ──▶ leht / Server Action / route
                                                        │
                                                        ▼
                                          Supabase (RLS kontrollib õigusi)
```

| Kaust | Mis seal on |
| --- | --- |
| `src/app/**/actions.ts` | Server Actionid (`"use server"`), mida komponendid kutsuvad nagu tavalisi async funktsioone |
| `src/app/**/route.ts` | Route Handlerid (nt `/auth/confirm`, `/api/export`) |
| `src/lib/<teema>/` | kontrollid, teisendused ja teated, mida actionid kasutavad; kõik testitud |
| `src/lib/supabase/` | Supabase'i kliendid ja sessiooni värskendamine |
| `src/middleware.ts` | käib iga lehe päringu eest, vt [Sisselogimine](#sisselogimine) |

## Supabase'i kliendid

- Serveris (Server Action, Route Handler): `createClient()` failist `src/lib/supabase/server.ts`. Tee uus klient iga päringu jaoks, ära jaga seda päringute vahel.
- Brauseris: `src/lib/supabase/client.ts`. Rakendus loeb ja kirjutab andmeid praegu ainult Server Actionite kaudu.
- Mõlemad kasutavad ainult `NEXT_PUBLIC_SUPABASE_URL`-i ja `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`-d (`.env.example`). `src/lib/supabase/env.ts` keeldub käivitumast, kui võti on secret / service_role võti või kui URL ei ole `https://` (erand: kohalik `http://127.0.0.1:54321`).

## Tulemuse kuju

Kõik Server Actionid tagastavad sama kujuga vastuse, mitte ei viska viga:

```ts
{ ok: true, ...andmed }
{ ok: false, message: "Eestikeelne teade", fieldErrors?: { väli: "teade" } }
```

`message` ja `fieldErrors` on kasutajale näitamiseks valmis. Toores andmebaasi- või Supabase'i viga logitakse serveris (`[intake] insert failed ...`) ega jõua kunagi brauserisse. Vormide actionid (sisselogimine, parool, andmete ja konto kustutamine) on tehtud `useActionState`-i jaoks ja kasutavad tüüpi `ActionState` failist `src/lib/action-state.ts`.

## Tarbimised — `src/app/intake/actions.ts`

| Action | Sisend | Vastus |
| --- | --- | --- |
| `addIntake(input)` | `{ substance, amountMg, takenAt, label }`, `takenAt` ISO aeg koos ajavööndiga | `{ ok, intake }` (koos `id`-ga, tagasivõtmiseks) |
| `deleteIntake(id)` | UUID | `{ ok }`; võõras või juba kustutatud rida → `NOT_FOUND` |
| `listIntakes(from, to)` | kaks ISO aega, vahemik kuni 35 päeva | `{ ok, intakes }`, uuemad ees |
| `listIntakePage({ before?, limit? })` | `before` = eelmise lehe `next`; `limit` 1–100, vaikimisi 50 | `{ ok, intakes, next }`; `next` on `null`, kui vanemaid pole |

- Server kontrollib kõike uuesti (`src/lib/intake/input.ts`): samad reeglid ja teated mis vormil, lisaks tüübid, tulevikuaeg, juhtmärgid nimetuses.
- „Täna“ ja „see nädal“ arvutab brauser, sest server töötab UTC-s ega tea kasutaja keskööd. Brauser saadab vahemiku (`src/lib/intake/today.ts`, `weekRange` failis `src/lib/stats/week.ts`).
- Ajaloo lehe jaoks rühmitab `groupByDay` (`src/lib/intake/history.ts`) laaditud lehed kohalike päevade kaupa koos päeva summadega; sama kirje kahelt lehelt läheb arvesse üks kord.
- Statistika arvutused on failides `src/lib/stats/` (päeva summad, nädala kokkuvõte, limiidi ületamised, võrdlus eelmise nädalaga).

## Seaded, konto ja eksport

### Päevalimiidid — `src/app/settings/actions.ts`

| Action | Sisend | Vastus |
| --- | --- | --- |
| `getSettings()` | — | `{ ok, settings }`; kasutajal pole veel rida → mõlemad limiidid `null` |
| `saveSettings(settings)` | `{ caffeineLimitMg, nicotineLimitMg }`, kumbki täisarv või `null` | `{ ok, settings }` (nii, nagu salvestati) |

Mõlemad väljad peavad olema saadetud (puuduv väli ei tähenda „limiiti pole“). Lubatud vahemikud on samad mis tabelis: kofeiin 1–2000 mg, nikotiin 1–200 mg (`LIMIT_RANGE` failis `src/lib/settings/types.ts`).

### Konto — `src/app/account/actions.ts`

| Action | Sisend | Vastus |
| --- | --- | --- |
| `getAccount()` | — | `{ ok, account: { email } }` |
| `signOutEverywhere()` | — | logib välja kõikjal ja suunab `/login`-i |
| `deleteMyData(prev, formData)` | vormiväli `confirm` = `KUSTUTA` | kustutab kõik kasutaja tarbimised; konto ja päevalimiidid jäävad alles |
| `deleteAccount(prev, formData)` | vormiväli `confirm` = `KUSTUTA` | kustutab konto koos kõigi andmetega ja suunab `/login?account=deleted` |

- `KUSTUTA` võib olla mis tahes suurtähtedega; ilma selleta ei kustutata midagi.
- `deleteAccount` kutsub andmebaasi funktsiooni `delete_my_account()` (vt [`DATABASE.md`](DATABASE.md)). See kustutab alati ainult kutsuja enda konto; tarbimised ja seaded kustuvad kaasa. Pärast seda kustutatakse selle seadme küpsised.
- Teised seadmed logitakse välja hiljemalt siis, kui nende sessiooni token aegub (Supabase'is vaikimisi tund). Andmeid nad selle aja jooksul enam ei näe.

### Andmete eksport — `GET /api/export`

Laeb alla kõik kasutaja tarbimised CSV-failina (`stimtracker-AAAA-KK-PP.csv`). Lehel piisab lingist:

```tsx
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
<a href={`/api/export?tz=${encodeURIComponent(tz)}`} download>Lae andmed alla</a>
```

- Veerud: aeg UTC-s, kohalik aeg (`tz` järgi, tundmatu vöönd → UTC), aine, kogus, nimetus. Eraldaja on semikoolon ja kümnendmurrud komaga, faili alguses BOM — nii avab Eesti Excel selle õigesti.
- Lahtrid, mis algavad `=`, `+`, `-` või `@`-ga, saavad ette ülakoma, et tabelarvutus neid valemina ei käivitaks.
- Vastus ei jää ühtegi vahemällu (`Cache-Control: private, no-store`). Sisselogimata kasutaja suunatakse `/login`-i.
