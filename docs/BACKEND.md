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

## Lemmikud — `src/app/favorites/actions.ts`

Lisa lehe lemmiktooted (nt „Monster 160 mg“), mida saab ühe vajutusega uuesti lisada. Leping (tüübid ja teated) on failis `src/lib/favorites/types.ts`.

| Action | Sisend | Vastus |
| --- | --- | --- |
| `listFavorites()` | — | `{ ok, favorites }`, vanemad ees, et nupud ei hüppaks |
| `addFavorite(input)` | `{ substance, label, amountMg }` | `{ ok, favorite }` (koos `id`-ga); sama toode teist korda → `FAVORITE_EXISTS`, üle 12 → `FAVORITES_FULL` |
| `deleteFavorite(id)` | UUID | `{ ok }`; juba kustutatud lemmik on ka `ok` |

- Sisendi reeglid on samad mis tarbimisel (`src/lib/favorites/input.ts`): tuntud aine, kogus üle 0 ja kuni aine maksimumini, nimetus 1–60 märki ilma reavahetusteta.
- Sama toode = sama aine, kogus ja nimetus, suurtähti ja tühikuid arvestamata (`sameProduct`). `addFavorite` võrdleb uut toodet kasutaja salvestatud lemmikutega enne lisamist; kui kaks vajutust jõuavad korraga kohale, peatab teise tabeli unique-reegel (viga `23505` → `FAVORITE_EXISTS`).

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
| `deleteMyData(prev, formData)` | vormiväli `confirm` = `KUSTUTA` | kustutab kõik kasutaja tarbimised; konto, päevalimiidid ja lemmikud jäävad alles |
| `deleteAccount(prev, formData)` | vormiväli `confirm` = `KUSTUTA` | kustutab konto koos kõigi andmetega ja suunab `/login?account=deleted` |

- `KUSTUTA` võib olla mis tahes suurtähtedega; ilma selleta ei kustutata midagi.
- `deleteAccount` kutsub andmebaasi funktsiooni `delete_my_account()` (vt [`DATABASE.md`](DATABASE.md)). See kustutab alati ainult kutsuja enda konto; tarbimised, seaded ja lemmikud kustuvad kaasa. Pärast seda kustutatakse selle seadme küpsised.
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

## Sisselogimine

### Actionid

| Fail | Action | Vormiväljad |
| --- | --- | --- |
| `src/app/login/actions.ts` | `signIn`, `signUp` | `email`, `password`, valikuliselt `next` |
| | `signOut` | — (logib välja ainult selles seadmes) |
| `src/app/password/actions.ts` | `requestPasswordReset` | `email` |
| | `updatePassword` | `password`, `confirmPassword` |

- `requestPasswordReset` vastab alati sama lausega („Kui selle e-postiga konto on olemas …“), et vormi abil ei saaks välja uurida, kes rakendust kasutab.
- `updatePassword` vajab sisseloginud kasutajat (tavaline sisselogimine või taastamislink). Pärast muutmist logitakse kasutaja teistes seadmetes välja.

### Middleware ja suunamised

`src/middleware.ts` värskendab iga lehe päringu eel Supabase'i sessiooni ja suunab (reeglid failis `src/lib/auth/routes.ts`):

| Kes | Kuhu läheb | Mis juhtub |
| --- | --- | --- |
| sisselogimata | rakenduse leht, nt `/history` | → `/login?next=%2Fhistory` |
| sisseloginud | `/login` | → `next`-is olev leht või `/` |
| kõik | `/auth/confirm` | ei suunata kunagi |
| kõik | Server Actioni kutse | ei suunata; RLS vastab ise „Logi sisse …“ |

`next` tuleb URL-ist, seega võib sinna keegi kirjutada ükskõik mida. `safeNextPath` (`src/lib/auth/next.ts`) lubab ainult selle saidi teid; `https://…`, `//…`, `/\…` jms asendatakse `/`-ga. Login-vorm peab `next`-i peidetud väljana edasi saatma.

### E-kirja lingid — `GET /auth/confirm`

Konto kinnitamise, parooli taastamise ja e-posti muutmise lingid avavad `/auth/confirm?token_hash=…&type=…`. Route kontrollib lingi ja logib kasutaja sisse:

| `type` | Pärast õnnestumist |
| --- | --- |
| `email`, `signup`, `email_change` | `/` |
| `recovery` | `/settings#password` (uue parooli vorm) |
| vigane link | `/login?link=invalid` |
| aegunud või kasutatud link | `/login?link=expired` |

Login-leht saab teate `loginNotice(searchParams)` abil (`src/lib/auth/notices.ts`). Sihtkoht sõltub ainult lingi tüübist, mitte lingis olevast aadressist.

**Supabase'i seadistus** (Authentication → URL Configuration ja Email Templates), teeb see, kellel on dashboardi ligipääs:

- **Site URL**: rakenduse aadress (arenduses `http://localhost:3000`).
- **Confirm signup**: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
- **Reset password**: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`
- **Change email address**: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email_change`

Vaikimisi mallid (`{{ .ConfirmationURL }}`) viivad Supabase'i lehele ja sealt tagasi rakenduse juurele, kus server sessiooni kätte ei saa. Seepärast on vaja ülaltoodud malle.

- **E-kirjade saatmine**: Supabase'i enda postiserver saadab kirju ainult projekti meeskonna aadressidele ja vaid paar kirja tunnis. Teised saavad registreerimisel või parooli taastamisel teate „Sellele aadressile ei saa praegu kirju saata“. Päris kasutajate jaoks tuleb seadistada oma SMTP (Authentication → Emails → SMTP Settings).
- Mõni e-posti teenus avab kirjas olevad lingid turvakontrolli jaoks ise ära. Siis on link juba kasutatud ja login-leht ütleb „aegunud“; uus link aitab.

## Turvalisus

### Päised (`next.config.ts`, `src/lib/security/`)

| Päis | Milleks |
| --- | --- |
| `Content-Security-Policy` | skriptid, stiilid ja ühendused ainult omalt saidilt ja oma Supabase'i projektist; ei mingeid frame'e ega pluginaid |
| `Strict-Transport-Security` | ainult https (arenduses välja lülitatud) |
| `X-Frame-Options: DENY` | rakendust ei saa teise saidi sisse panna |
| `X-Content-Type-Options: nosniff` | brauser ei arva sisu tüüpi |
| `Referrer-Policy` | teised saidid näevad ainult domeeni, mitte lehe aadressi |
| `Permissions-Policy` | kaamera, mikrofon, asukoht jm välja lülitatud |
| `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` | teised saidid ei pääse aknale ega vastustele ligi |

Lisaks: `X-Powered-By` päist ei saadeta, Server Actioni päring võib olla kuni 100 kB ja `robots.txt` palub otsingumootoritel rakendusest eemale hoida.

### Reeglid koodi kirjutamisel

- **Server ei usalda brauserit.** Iga Server Action kontrollib oma sisendi ise, ka siis, kui vorm juba kontrollis.
- **Kasutaja id-d ei saadeta.** `user_id` täidab andmebaas, õigusi kontrollib RLS. Koodis ei tehta kunagi `.eq("user_id", ...)` õiguste pärast.
- **Ainult publishable võti.** Secret / service_role võti ei tohi olla koodis, `.env.local`-is ega Verceli seadetes.
- **Toores viga ainult logisse.** Kasutajale läheb eestikeelne teade; Postgresi ja Supabase'i teated võivad paljastada skeemi.
- **Suunamine ainult oma saidile.** URL-ist tulnud aadress käib läbi `safeNextPath`-i.
- **Filtrisse ainult kontrollitud väärtused.** `.or()` jms filtritesse lähevad ainult kontrollitud ISO ajad ja UUID-d (vt `listIntakePage`).
- **Uus loogika tuleb koos testiga** (`npm test`), sh vigased ja pahatahtlikud sisendid.
