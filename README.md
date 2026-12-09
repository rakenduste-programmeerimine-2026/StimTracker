# StimTracker

Kofeiini ja nikotiini jälgija: logi, mida jõid või tarbisid, ja vaata, kui palju sellest on hinnanguliselt veel kehas.

Next.js (App Router) · TypeScript · Supabase · Vitest

**Live:** https://stimtracker.vercel.app

## Probleem, ulatus ja edukriteerium

**Probleem.** Noored täiskasvanud, kes joovad kohvi ja energiajooke ning kasutavad snusi, sigarette või veipi, ei tea tavaliselt, kui palju kofeiini ja nikotiini on neil parasjagu kehas. Selle teadmiseta on raske märgata harjumuse kasvamist, pidada kinni päevalimiidist või lõpetada kofeiin õigel ajal enne und.

**Sihtkasutaja.** Umbes 18–30-aastased, kes tarbivad kofeiini ja/või nikotiini iga päev ja tahavad kiiret ning privaatset logi telefonis.

**Ulatus.** Kirje lisamine ühe vajutusega valmisvalikutest või oma koguse ja kellaajaga; tänased kogused ja hinnang, kui palju on veel kehas (poolestusaeg: kofeiin 5 h, nikotiin 2 h), koos päeva kõvera ja „Uneks valmis" ajaga; päevalimiidid; lemmikud; ajalugu päevade kaupa; nädala statistika; CSV eksport; konto haldus koos andmete ja konto kustutamisega. Eestikeelne, vaikimisi tume teema, avaekraanile paigaldatav.

**Väljaspool ulatust.** Meditsiiniline nõuanne, inimesepõhine täpne farmakokineetika, tootekataloog vöötkoodiga, andmete jagamine teiste kasutajatega.

**Edukriteerium.** Testkasutaja lisab päeva kirjed, kulutades ühele kirjele alla 10 sekundi, ning loeb Täna lehelt ilma abita õigesti, kui palju kofeiini on tal kehas ja millal on ta uneks valmis.

## Käivitamine

```bash
npm install
cp .env.example .env.local   # täida Supabase'i väärtused
npm run dev                  # http://localhost:3000
```

## Käsud

| Käsk | Mida teeb |
| --- | --- |
| `npm run dev` | arendusserver |
| `npm run build` | tootmisbuild |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScripti kontroll |
| `npm test` | Vitesti testid |

## Dokumentatsioon

- [`docs/DATABASE.md`](docs/DATABASE.md) — tabelid, RLS ja valmis päringud
- [`docs/BACKEND.md`](docs/BACKEND.md) — Server Actionid, sisselogimine, eksport ja turvareeglid
- [`docs/FRONTEND.md`](docs/FRONTEND.md) — lehed, store'id, komponendid, disain ja UI reeglid

## Töövoog

- Iga muudatus algab issue'st, branch on `<tüüp>/<issue nr>-<lühinimi>` (nt `feat/4-today-page`).
- Commitid [Angulari formaadis](https://www.conventionalcommits.org/): `feat(ui): ...`, `fix: ...`, `test: ...`.
- Main'i otse ei pushi keegi: PR, teise liikme review, siis merge.
- GitHub Actions käivitab igas PR-is **App checks** (lint, typecheck, testid, build) ja kui PR muudab kausta `supabase/`, ka **Database tests** (pgTAP). Punase kontrolliga PR-i ei merge'ita.
