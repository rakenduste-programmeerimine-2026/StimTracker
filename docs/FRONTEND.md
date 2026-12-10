# StimTrackeri frontend

Omanik: Joosep (frontend ja disain). Siin on kirjas, kuidas lehed ja komponendid on üles ehitatud, kust nad andmed saavad ja milliseid reegleid uue UI tegemisel järgida. Serveri poolt kirjeldab [`docs/BACKEND.md`](BACKEND.md), andmebaasi [`docs/DATABASE.md`](DATABASE.md).

## Lehed

| Aadress | Fail | Komponent | Mida näitab |
| --- | --- | --- | --- |
| `/` | `src/app/(app)/page.tsx` | `TodayView` | Täna: palju on kehas, päevalimiit, „Uneks valmis", päeva kõverad, lemmikute kiirlisamine |
| `/add` | `src/app/(app)/add/page.tsx` | `AddIntakeView` | Lemmikud, viimati lisatud, valmisvalikud ja käsitsi lisamine |
| `/history` | `src/app/(app)/history/page.tsx` | `HistoryView` | Kirjed päevade kaupa, „Näita vanemaid", kustutamine |
| `/stats` | `src/app/(app)/stats/page.tsx` | `StatsView` | Nädala tulbad ja kokkuvõte kummagi aine kohta |
| `/settings` | `src/app/(app)/settings/page.tsx` | `SettingsView` jt | Päevalimiidid, parool, CSV, konto |
| `/login` | `src/app/login/page.tsx` | `LoginForm` | Sisselogimine ja konto loomine |
| `/login/forgot` | `src/app/login/forgot/page.tsx` | `ForgotPasswordForm` | Parooli taastamise link |

`(app)` on route group: kõik selle lehed on `AppShell` sees (päis, alumine menüü, veateade). `/login` lehed on ilma selleta. Sisse logimata kasutaja suunab middleware `/login`-i.

Lisaks: `src/app/not-found.tsx` (vale aadress), `src/app/error.tsx` (leht jooksis kokku), `src/app/manifest.ts` ja `src/app/icon.svg` (avaekraani app ja vahelehe ikoon).

## Andmed: store'id

Komponendid ei kutsu Server Actioneid otse, vaid käivad läbi väikese store'i (`useSyncExternalStore`). Nii näevad kõik lehed samu andmeid ja lisamine paistab kohe, enne kui server vastab.

| Store | Fail | Hoiab | Server Actionid |
| --- | --- | --- | --- |
| Kirjed | `src/lib/intake/store.ts` | eilsest keskööst alates kirjed + „Näita vanemaid" lehed | `src/app/intake/actions.ts` |
| Seaded | `src/lib/settings/store.ts` | päevalimiidid | `src/app/settings/actions.ts` |
| Lemmikud | `src/lib/favorites/store.ts` | kasutaja lemmiktooted | `src/app/favorites/actions.ts` |

Reeglid:

- Hook (`useIntakes`, `useSettings`, `useFavorites`) laadib andmed esimesel kasutusel ise.
- Lisamine ja kustutamine muudavad ekraani kohe ja keeravad muudatuse tagasi, kui server keeldub. Kirjetel on salvestamise ajal ajutine id `pending-…` (`isPending`).
- Iga store'il on `reset…Store()`. `LoginForm` kutsub need välja, et järgmine kasutaja samas seadmes eelmise andmeid ei näeks.
- Ühenduse katkemine (visatud viga) muutub eestikeelseks teateks; serveri teated näidatakse nii, nagu need tulevad.

Brauseri mällu (`localStorage`) läheb ainult teema (`src/lib/theme.ts`) ja „Viimati lisatud" (`src/lib/intake/recent.ts`). Mõlemad loetakse `try/catch`-iga, sest mälu võib puududa või olla täis.

## Arvutused

Kõik numbrid arvutatakse brauseris, kasutaja enda ajavööndis.

- `src/lib/intake/decay.ts`: palju kogusest on alles (poolestusaeg: kofeiin 5 h, nikotiin 2 h).
- `src/lib/intake/today.ts`: Täna lehe kokkuvõte. „Täna kokku" ja limiit loevad ainult tänaseid kirjeid, „praegu kehas" arvestab ka eilseid.
- `src/lib/intake/sleep.ts`: millal langeb kofeiin alla 50 mg.
- `src/lib/intake/curve.ts`: päeva kõver 10-minutiliste sammudega.
- `src/lib/stats/`: nädala statistika (Uku).

Need on hinnangud, mitte meditsiiniline nõuanne; UI ütleb seda Täna lehe allosas.

## Komponendid

| Komponent | Kasutus |
| --- | --- |
| `AppShell`, `BottomNav` | päis ja alumine menüü (Täna, Nädal, +, Ajalugu, Seaded) |
| `SubstanceCard` | Täna lehe mõõtesilinder: täna kokku skaalal 0–500 mg (kofeiin) / 0–50 mg (nikotiin), jaotised viiendikes silindrist väljaspool; päevalimiit on katkendjoon (`gaugeScale`); nikotiinil all ka „kehas praegu" |
| `CaffeineBodyBar` | kitsas riba silindrite vahel: kofeiin kehas praegu, kolm plokki (punane üle 200 mg, kollane 50–200 mg, roheline alla 50 mg) ja piirid nende vahel; number all on tsooni värvi (`lib/intake/bodyZone.ts`) |
| `SleepHint`, `DayChart`, `QuickFavorites` | Täna lehe kaardid |
| `PresetButtons`, `RecentPicks`, `FavoritePicks`, `FavoriteStar`, `IntakeForm` | Lisa leht |
| `HistoryView`, `StatsView`, `WeekChart` | ajalugu ja nädal |
| `SettingsView`, `PasswordForm`, `DataExport`, `AccountActions` | seaded |
| `LoginForm`, `ForgotPasswordForm`, `SignOutButton` | sisselogimine |
| `StatusPage` | „Sellist lehte pole" ja „Midagi läks valesti" |
| `Logo`, `ThemeToggle`, `IntakeErrorBanner` | üldised |

Iga komponendi kõrval on `.module.css` ja `.test.tsx`.

## Disain

Stiil on küberpunk: peaaegu must taust, peen ruudustik ja skaneerimisjooned, neoonvärvid ja lõigatud nurgad. Tume teema on vaikimisi, hele on valikuline (`<html data-theme="light">`). Värvid ja mõõdud on muutujad failis `src/app/globals.css`; komponendid kasutavad ainult neid, mitte otse hex-väärtusi.

| Muutuja | Tähendus |
| --- | --- |
| `--bg`, `--surface`, `--surface-2`, `--line` | taust, kaardid, eraldajad |
| `--text`, `--muted` | põhitekst ja teisene tekst |
| `--caffeine`, `--nicotine` (+ `-dim`) | ainete värvid: kollane ja tsüaan |
| `--accent` (+ `-dim`) | magenta: põhitegevus (Lisa-nupp, aktiivne valik) |
| `--primary` | vormide põhinupud („Logi sisse", „Salvesta") |
| `--ok`, `--danger` | salvestatud / hoiatus ja kustutamine |
| `--cut-sm` (7 px), `--cut-md` (12 px) | lõigatud nurgad `clip-path`-ina: nupud ja väljad / kaardid; `--r-sm` ja `--r-md` on 0 |
| `--font-body`, `--font-display` | üks kiri kogu rakenduses: Chakra Petch (`@fontsource/chakra-petch`) |

Põhimõtted:

- Üks kirjatüüp kõikjal; pealkirjad suurtähtedega ja hõredamalt.
- Ümarate nurkade asemel lõigatud nurgad. Kuna `clip-path` lõikaks välise fookusraami ära, joonistatakse nuppude ja väljade fookus sissepoole (`globals.css`).
- Aine värv kannab tähendust: kofeiin alati kollane, nikotiin tsüaan, ka graafikutes. Magenta on ainult põhitegevus.
- Nupud ja lingid vähemalt 44 × 44 px.
- Ikoonid on SVG-d (mitte emoji); ainult kaunistavad ikoonid saavad `aria-hidden`.

## UI reeglid

- **Tekstid on koodis eesti keeles** ja näidatakse läbi `t()`-i (vt „Keeled" allpool). Nupp ütleb, mis juhtub („Lisa", „Kustuta jäädavalt"), veateade ütleb, mis valesti läks ja mida teha.
- **Vormid** kasutavad `noValidate` ja oma eestikeelseid teateid välja all (`aria-invalid`, `aria-describedby`). Väljad on kontrollitud (`value` + `onChange`), sest React 19 form action tühjendaks muidu väljad pärast saatmist.
- **Kustutamine** küsib kinnitust: kirje puhul teine nupuvajutus, konto ja kõigi andmete puhul sõna KUSTUTA.
- **Olekud**: igal andmeid laadival vaatel on laadimine, viga koos „Proovi uuesti" nupuga ja tühi olek, mis ütleb, mida edasi teha.
- **Ligipääsetavus**: graafikutel on `role="img"` ja tekstiline kokkuvõte, tasemetel `role="meter"`, teadetel `role="status"` / `role="alert"`.
- **Kell**: komponendid saavad `now` ja andmed testides propsina (`TodayView`, `HistoryView`, `StatsView`), päris lehel tulevad need `useNow`-st ja store'ist. Esimene renderdus näitab ainult pealkirja, et serveri ja brauseri HTML klapiks.

## Keeled

- Eesti keel on vaikimisi, inglise keel valitakse päises lipunupuga (`LanguageToggle`, näitab praeguse keele lippu). Valik on küpsises `stimtracker.lang`, nii et server renderdab lehe kohe õiges keeles.
- Koodis kirjutatakse tekst eesti keeles ja see on ühtlasi tõlke võti: `const t = useT(); t("Võta tagasi")`, väärtustega `t("Lisatud: {name}, {mg}", { name, mg })`. Kuupäevad ja komad: `useI18n()` annab `lang` ja `locale`, `formatMg(mg, lang)`.
- Serverikomponendis `<Translated>…</Translated>` või `getT()` / `pageTitle()` failist `src/lib/i18n/server.ts`.
- Ingliskeelsed tekstid on failis `src/lib/i18n/en.ts`. Backendi eestikeelsed teated tõlgitakse samuti seal, näitamise hetkel; numbritega teated (nt „Limiit peab olema 0–1000 mg.") lähevad `EN_MESSAGE_PATTERNS`-i. Backendi koodi ei muudeta.
- Salvestatud nimetus jääb eesti keelde („Kohv"), tõlgitakse näitamisel. Kasutaja enda nimetus, millele tõlget pole, jääb nagu on.
- `src/lib/i18n/en.test.ts` kukub, kui mõnel tekstil pole tõlget: uue teksti lisamisel lisa rida ka `en.ts`-i.

## Testid

- Vitest + Testing Library (jsdom). Testid kontrollivad seda, mida kasutaja näeb ja teeb: rollid, nimed, klikid (`userEvent`).
- Server Actionid asendatakse testis libaga: `src/test/mockIntakeActions.ts` ja `src/test/fakeFavoriteActions.ts` käituvad nagu päris backend (sama leping, võivad ebaõnnestuda `failNext`-iga).
- Kuupäevast sõltuv test fikseerib kella (`vi.useFakeTimers({ toFake: ["Date"] })`), et see ei kukuks keskööl.

## Uue lehe lisamine

1. Loo `src/app/(app)/<nimi>/page.tsx`, mis ekspordib `metadata` ja renderdab ühe komponendi.
2. Tee komponent `src/components/<Nimi>View.tsx` koos `.module.css` ja `.test.tsx`-iga.
3. Kui leht vajab uusi andmeid: lepi Ukuga kokku Server Actioni nimi ja tüübid (`src/lib/<teema>/types.ts`) enne, kui keegi alustab, ja kasuta seda store'i kaudu.
4. Vajadusel lisa link `BottomNav`-i (`NAV_ITEMS`); menüüs on ruumi viiele.
