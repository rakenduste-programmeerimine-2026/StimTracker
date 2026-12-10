// English for every Estonian text in the UI, keyed by the Estonian text
// itself. {name} marks a value filled in by the code:
//   t("Lisatud: {name}, {mg}", { name, mg }).
// src/lib/i18n/en.test.ts fails when a text in the code has no entry here.

export const EN: Record<string, string> = {
  // App
  "Kofeiini ja nikotiini jälgija": "Caffeine and nicotine tracker",
  "Vaata, kui palju kofeiini ja nikotiini on sinus praegu.": "See how much caffeine and nicotine is in you right now.",
  Kofeiin: "Caffeine",
  Nikotiin: "Nicotine",

  // Header and navigation
  Peamenüü: "Main menu",
  Täna: "Today",
  Nädal: "Week",
  Lisa: "Add",
  Ajalugu: "History",
  Seaded: "Settings",
  "Logi välja": "Sign out",
  "Lülita heledale teemale": "Switch to light theme",
  "Lülita tumedale teemale": "Switch to dark theme",

  // Shared
  "Proovi uuesti": "Try again",
  Sulge: "Close",
  Loobu: "Cancel",
  "Salvestan…": "Saving…",
  "Laen…": "Loading…",

  // Today
  "Laen tänaseid kirjeid…": "Loading today's entries…",
  "täna kokku": "today in total",
  "eilsest alles": "left from yesterday",
  "täna pole lisatud": "nothing added today",
  "{name}: täna kokku": "{name}: today in total",
  Kehas: "In body",
  Kordi: "Times",
  "{mg} üle limiidi": "{mg} over the limit",
  "{mg} limiidini": "{mg} to the limit",
  "Kofeiin kehas praegu": "Caffeine in the body now",
  "ei sega und": "won't disturb sleep",
  "üle uneks sobiva": "above what suits sleep",
  "üle ühe doosi piiri": "above one safe dose",
  "Silinder: täna kokku, katkendjoon on sinu päevalimiit. Keskmine riba: kofeiin kehas praegu (alla 50 mg ei sega und, üle 200 mg on rohkem kui üks ohutu doos).":
    "Cylinder: today in total, the dashed line is your daily limit. Middle bar: caffeine in the body now (under 50 mg won't disturb sleep, over 200 mg is more than one safe dose).",
  Lemmikud: "Favourites",
  "Pane Lisa lehel tootele täht, siis saad selle siit ühe vajutusega lisada.":
    "Star a product on the Add page to add it from here with one tap.",
  "Lisa lemmikuid": "Add favourites",
  "Uneks valmis": "Ready for sleep",
  "Uneks valmis {time}": "Ready for sleep {time}",
  "Siis on kofeiini alla {mg} mg, kui rohkem ei joo.": "Caffeine will be under {mg} mg then, if you don't drink more.",
  "Kofeiini on alla {mg} mg, see ei tohiks und segada.": "Caffeine is under {mg} mg, it shouldn't disturb your sleep.",
  "Päeva jooksul": "During the day",
  "{name} kehas täna: kõige rohkem {peak} kell {time}, praegu {now}.":
    "{name} in the body today: at most {peak} at {time}, now {now}.",
  "{name} kehas täna: 0 mg.": "{name} in the body today: 0 mg.",
  "kuni {mg} mg": "up to {mg} mg",
  "uni {mg} mg": "sleep {mg} mg",
  "praegu {mg} mg": "now {mg} mg",
  "Pidev joon: kehas kuni praeguseni. Katkendjoon: kuidas kogus langeb, kui rohkem ei lisa. Kolmnurgad: lisamise ajad.":
    "Solid line: in the body until now. Dashed line: how the amount falls if you add nothing more. Triangles: when you added something.",
  "Täna pole veel midagi lisatud.": "Nothing added today yet.",
  "Lisa esimene": "Add the first one",
  "Kehas oleva koguse hinnang põhineb keskmistel poolestusaegadel (kofeiin 5 h, nikotiin 2 h). See on ligikaudne ja ei ole meditsiiniline nõuanne.":
    "The amount in the body is estimated from average half-lives (caffeine 5 h, nicotine 2 h). It is approximate and not medical advice.",

  // Week
  "Laen nädala kirjeid…": "Loading the week's entries…",
  "Sel nädalal pole veel midagi lisatud.": "Nothing added this week yet.",
  "{name} päevade kaupa": "{name} by day",
  ", üle limiidi": ", over the limit",
  "limiit {mg}": "limit {mg}",
  "Päevas keskmiselt": "Daily average",
  "Kõige rohkem": "Most",
  "Päevi, mil tarbisid": "Days with any",
  "Üle limiidi ({mg})": "Over the limit ({mg})",

  // Add
  "Muu kogus või aeg": "Other amount or time",
  "Lisatud: {name}, {mg}": "Added: {name}, {mg}",
  "Võta tagasi": "Undo",
  "Lisa {name}, {mg}": "Add {name}, {mg}",
  "Lisa {name}": "Add {name}",
  "Lisa uuesti {name}, {mg}": "Add again {name}, {mg}",
  "Lisa lemmikuks: {name}": "Add to favourites: {name}",
  "Eemalda lemmikutest: {name}": "Remove from favourites: {name}",
  Valmis: "Done",
  Muuda: "Edit",
  Eemalda: "Remove",
  "Vajuta toote juures tähte, siis jääb see siia.": "Tap the star next to a product to keep it here.",
  "Viimati lisatud": "Recently added",
  "Lisa käsitsi": "Add by hand",
  Aine: "Substance",
  "Kogus (mg)": "Amount (mg)",
  "nt 95": "e.g. 95",
  Aeg: "Time",
  "Nimetus (valikuline)": "Name (optional)",
  "nt Monster, Velo": "e.g. Monster, Velo",

  // Products: groups, names and sizes (src/lib/intake/presets.ts)
  "Kohv ja tee": "Coffee and tea",
  Energiajoogid: "Energy drinks",
  Karastusjoogid: "Soft drinks",
  Nikotiinipadjad: "Nicotine pouches",
  Sigaretid: "Cigarettes",
  Veip: "Vape",
  Kohv: "Coffee",
  "Must tee": "Black tea",
  "VELO tugev": "VELO strong",
  "Muu sigarett": "Other cigarette",
  "Vape lühike": "Vape, short",
  "Vape pikk": "Vape, long",
  "tass, 240 ml": "cup, 240 ml",
  "1 padi": "1 pouch",
  "6 mg/padi": "6 mg/pouch",
  "10,9 mg/padi": "10.9 mg/pouch",
  "1 sigarett": "1 cigarette",
  "~3 tõmmet": "~3 puffs",
  "~10 tõmmet": "~10 puffs",
  "~30 tõmmet": "~30 puffs",

  // History
  "Laen kirjeid…": "Loading entries…",
  Eile: "Yesterday",
  "{day}: kirjed": "{day}: entries",
  "{name}, {mg} kell {time}": "{name}, {mg} at {time}",
  Kustuta: "Delete",
  "Kustuta {name}": "Delete {name}",
  "Kinnita: kustuta {name}": "Confirm: delete {name}",
  "Näita vanemaid": "Show older",
  "Vanemaid kirjeid pole.": "No older entries.",

  // Settings
  "Pane endale päevalimiit. Täna lehel näed, kui lähedal sa sellele oled. Tühjaks jättes limiiti pole.":
    "Set yourself a daily limit. The Today page shows how close you are to it. Leave it empty for no limit.",
  Päevalimiidid: "Daily limits",
  "{name} päevas": "{name} per day",
  "limiiti pole": "no limit",
  Salvesta: "Save",
  "Salvestatud.": "Saved.",
  Parool: "Password",
  "Kui tulid e-kirja lingiga, pane siia uus parool. Pärast muutmist logitakse sind teistes seadmetes välja.":
    "If you came from the e-mail link, set a new password here. After the change you are signed out on other devices.",
  "Muuda parooli": "Change password",
  "Uus parool": "New password",
  "Uus parool uuesti": "New password again",
  "Vähemalt {n} märki.": "At least {n} characters.",
  "Muudan…": "Changing…",
  Andmed: "Data",
  "Kõik sinu kirjed ühes failis, mille saab avada Excelis või Google Sheetsis.":
    "All your entries in one file that opens in Excel or Google Sheets.",
  "Laadi alla (CSV)": "Download (CSV)",
  "Valmistan faili…": "Preparing the file…",
  "Fail on alla laaditud.": "The file has been downloaded.",
  "Logi uuesti sisse ja proovi siis uuesti.": "Sign in again and then try again.",
  "Faili ei õnnestunud teha. Proovi uuesti.": "Couldn't make the file. Try again.",
  Konto: "Account",
  "Sisse logitud: {email}": "Signed in: {email}",
  "Kui jäid kuskil võõras seadmes sisse logituks, logi välja kõikjalt korraga.":
    "If you stayed signed in on someone else's device, sign out everywhere at once.",
  "Logi kõikjalt välja": "Sign out everywhere",
  "Kustuta kõik andmed": "Delete all data",
  "Kustuta konto": "Delete account",
  "Kustutatakse kõik sinu kirjed. Konto ja päevalimiidid jäävad alles. Seda ei saa tagasi võtta.":
    "All your entries will be deleted. Your account and daily limits stay. This can't be undone.",
  "Kustutatakse sinu konto koos kõigi kirjete ja päevalimiitidega. Seda ei saa tagasi võtta. Soovi korral laadi enne andmed alla.":
    "Your account will be deleted with all entries and daily limits. This can't be undone. Download your data first if you want it.",
  "Kirjuta kinnituseks {word}": "Type {word} to confirm",
  "{action} jäädavalt": "{action} for good",
  "Kustutan…": "Deleting…",

  // Login
  "Logi sisse": "Sign in",
  "Loo konto": "Create account",
  "E-post": "E-mail",
  "Unustasid parooli?": "Forgot your password?",
  "Oota…": "Wait…",
  "Sisesta oma e-post. Saadame lingi, millega saad uue parooli panna.":
    "Enter your e-mail. We'll send a link for setting a new password.",
  "Uue parooli link": "New password link",
  "Saada link": "Send link",
  "Saadan…": "Sending…",
  "Tagasi sisselogimisele": "Back to sign in",

  // Status pages
  "Lehte ei leitud": "Page not found",
  "Sellist lehte pole": "There is no such page",
  "Aadress võib olla valesti kirjutatud või leht on ära kolinud.": "The address may be mistyped, or the page has moved.",
  "Midagi läks valesti": "Something went wrong",
  "Seda lehte ei õnnestunud näidata. Sinu kirjed on alles.": "This page couldn't be shown. Your entries are safe.",
  "Ava Täna leht": "Open the Today page",

  // Messages from the server and the form checks (src/lib/**). They are
  // written in Estonian there and translated only here, on display.
  "Ühendus serveriga katkes. Kontrolli internetiühendust ja proovi uuesti.":
    "Lost the connection to the server. Check your internet connection and try again.",
  "Logi sisse, et tarbimisi salvestada ja näha.": "Sign in to save and see your intakes.",
  "Salvestamine ebaõnnestus. Proovi uuesti.": "Saving failed. Try again.",
  "Tarbimist ei leitud. Võib-olla on see juba kustutatud.": "Intake not found. It may already be deleted.",
  "Mõni väli on vigane. Kontrolli kogust, nimetust ja kellaaega.": "A field is invalid. Check the amount, name and time.",
  "Andmed on vigased. Värskenda lehte ja proovi uuesti.": "The data is invalid. Refresh the page and try again.",
  "Vali, kas see oli kofeiin või nikotiin.": "Choose whether it was caffeine or nicotine.",
  "Sisesta kogus milligrammides.": "Enter the amount in milligrams.",
  "Kogus peab olema number, näiteks 95 või 1,5.": "The amount must be a number, for example 95 or 1.5.",
  "Kogus peab olema number.": "The amount must be a number.",
  "Kogus peab olema suurem kui 0.": "The amount must be more than 0.",
  "Sisesta kellaaeg.": "Enter the time.",
  "Kellaaeg ei ole õiges vormingus.": "The time is not in the right format.",
  "Aeg ei saa olla tulevikus.": "The time can't be in the future.",
  "Nimetus peab olema tekst.": "The name must be text.",
  "Nimetus ei tohi sisaldada reavahetusi ega muid erimärke.": "The name can't contain line breaks or other special characters.",
  "Logi sisse, et lemmikuid salvestada ja näha.": "Sign in to save and see your favourites.",
  "Lemmikute laadimine ebaõnnestus. Proovi uuesti.": "Loading favourites failed. Try again.",
  "Lemmiku salvestamine ebaõnnestus. Proovi uuesti.": "Saving the favourite failed. Try again.",
  "Lemmiku eemaldamine ebaõnnestus. Proovi uuesti.": "Removing the favourite failed. Try again.",
  "See on juba lemmikutes.": "This is already a favourite.",
  "Lemmikuid saab olla kuni 12. Eemalda mõni, et uus lisada.": "You can have up to 12 favourites. Remove one to add a new one.",
  "Logi sisse, et päevalimiite salvestada ja näha.": "Sign in to save and see your daily limits.",
  "Päevalimiitide laadimine ebaõnnestus. Proovi uuesti.": "Loading daily limits failed. Try again.",
  "Päevalimiitide salvestamine ebaõnnestus. Proovi uuesti.": "Saving daily limits failed. Try again.",
  "Limiit on lubatud vahemikust väljas.": "The limit is outside the allowed range.",
  "Limiidid on vigased. Paranda märgitud väljad.": "The limits are invalid. Fix the marked fields.",
  "Sisesta täisarv milligrammides või jäta tühjaks.": "Enter a whole number of milligrams or leave it empty.",
  "Logi sisse, et oma kontot näha.": "Sign in to see your account.",
  "Andmete kustutamine ebaõnnestus. Proovi uuesti.": "Deleting the data failed. Try again.",
  "Kustutatud: 1 kirje.": "Deleted: 1 entry.",
  "Kontot ei õnnestunud kustutada. Sinu andmed on alles. Proovi uuesti.":
    "Couldn't delete the account. Your data is safe. Try again.",
  "Andmete allalaadimine ebaõnnestus. Proovi uuesti.": "Downloading the data failed. Try again.",
  "Kui selle e-postiga konto on olemas, saatsime sinna lingi uue parooli seadmiseks.":
    "If there is an account with this e-mail, we sent it a link for setting a new password.",
  "Parool on muudetud.": "Your password has been changed.",
  "Logi sisse, et parooli muuta. Kui unustasid parooli, küsi e-postile uus link.":
    "Sign in to change your password. If you forgot it, ask for a new link by e-mail.",
  "Midagi läks valesti. Proovi uuesti.": "Something went wrong. Try again.",
  "Vale e-post või parool.": "Wrong e-mail or password.",
  "Kinnita enne sisselogimist oma e-posti aadress (link on kirjas).":
    "Confirm your e-mail address before signing in (the link is in the e-mail).",
  "Selle e-postiga konto on juba olemas. Logi sisse.": "There is already an account with this e-mail. Sign in.",
  "Parool on liiga nõrk. Vali pikem või keerulisem parool.": "The password is too weak. Choose a longer or more complex one.",
  "Uute kontode loomine on praegu suletud.": "Creating new accounts is closed right now.",
  "Liiga palju katseid. Proovi mõne minuti pärast uuesti.": "Too many attempts. Try again in a few minutes.",
  "Liiga palju kirju saadetud. Proovi mõne minuti pärast uuesti.": "Too many e-mails sent. Try again in a few minutes.",
  "Uus parool peab olema vanast erinev.": "The new password must be different from the old one.",
  "Turvalisuse huvides logi uuesti sisse ja muuda siis parooli.":
    "For your security, sign in again and then change the password.",
  "Sessioon on aegunud. Logi uuesti sisse.": "Your session has expired. Sign in again.",
  "Sellele e-posti aadressile ei saa kirju saata. Kontrolli aadressi.": "E-mail can't be sent to this address. Check the address.",
  "Sellele aadressile ei saa praegu kirju saata. Proovi hiljem uuesti.": "E-mail can't be sent to this address right now. Try again later.",
  "Konto on loodud. Ava e-postile saadetud link ja logi siis sisse.":
    "Your account has been created. Open the link sent to your e-mail, then sign in.",
  "Sisesta e-posti aadress.": "Enter your e-mail address.",
  "E-posti aadress ei ole õiges vormingus.": "The e-mail address is not in the right format.",
  "Sisesta parool.": "Enter your password.",
  "Paroolid ei ole samad.": "The passwords don't match.",
  "See link on aegunud või juba kasutatud. Logi sisse või küsi uus link.":
    "This link has expired or was already used. Sign in or ask for a new link.",
  "Link ei ole õige. Ava see otse e-kirjast või küsi uus link.": "The link isn't valid. Open it straight from the e-mail or ask for a new one.",
  "Sinu konto ja kõik andmed on kustutatud.": "Your account and all your data have been deleted.",
};

// Messages that arrive with their numbers already filled in, e.g. the
// server's "Limiit peab olema 0–1000 mg.". Matched by shape; {name} stands
// for whatever is there. Keep them whole, specific sentences, so a product
// name the user typed never matches one (see translate.ts).
export const EN_MESSAGE_PATTERNS: Record<string, string> = {
  "Limiit peab olema {min}–{max} mg.": "The limit must be {min}–{max} mg.",
  "Kogus on liiga suur, maksimaalselt {max} mg korraga.": "The amount is too large, at most {max} mg at a time.",
  "Nimetus võib olla kuni {max} märki.": "The name can be up to {max} characters.",
  "Parool peab olema vähemalt {min} märki.": "The password must be at least {min} characters.",
  "Parool võib olla kuni {max} märki.": "The password can be up to {max} characters.",
  "Kustutatud: {count} kirjet.": "Deleted: {count} entries.",
  "Kinnitamiseks kirjuta {word}.": "Type {word} to confirm.",
};
