# Garaway – zadání pro Claude Code (aktualizováno 13. 12. 2026, sjednoceno s copy, bez CMS)

Určeno jako vstup pro Claude Code v novém repu. Rozdělené na dva soubory: **A) CLAUDE.md** (vložit do kořene repa) a **B) první prompt**.

**Co přiložit do repa:**
- do `docs/`: `design-system.md` (autoritativní, má přednost), `voice-and-copy.md` (texty a slovník, rozhodnuto), `sharing.md` (sdílení a OG, fáze 2); `research-a-start.md` jen jako kontext
- do `assets/` (nebo `public/`): `garaway-logo-basic.svg` (logo), `loader-reference.html` (referenční kód loaderu i hero rozložení)
- `hero-scene.md` (kreslená scéna garáže) se **nepřikládá**, hero je zatím podle loader-reference (viz níže)

---

## A) CLAUDE.md

```md
# Garaway

Webová appka (garaway.app). Prodejce jednorázově nahraje věci, dostane **jeden odkaz** na veřejnou stránku výprodeje a sdílí ho do FB skupin, IG, WhatsAppu. Kupující bez registrace vybere věc(i) a otevře předvyplněnou zprávu na WhatsApp / do e-mailu. Žádné platby, doprava, chat.

**Stav projektu:** MVP pro osobní použití (jeden uživatel, autor). Architektura a datový model se ale od začátku dělají tak, aby šly otevřít dalším lidem bez přepisování.

## Dokumenty (čti je, jsou závazné)
- `docs/design-system.md`: vzhled, tokeny, komponenty, loader (autoritativní)
- `docs/voice-and-copy.md`: tón, slovník, texty stavů (autoritativní, vše v něm je rozhodnuto)
- `docs/sharing.md`: sdílení a OG obrázky (fáze 2)
- `assets/loader-reference.html`: logika, časy a rozložení hero; `assets/garaway-logo-basic.svg`: logo

## Tech stack
**Stejný jako repo Proficheck.** Před zahájením si projdi repo Proficheck (package.json, framework, router, styling, DB/auth vrstva, lint/test/CI konfigurace, struktura složek, konvence pojmenování) a převezmi je 1:1: stejný framework, verze, správce balíčků, linting, formátování a styl kódu. Pokud k repu Proficheck nemáš přístup, **zeptej se**, nehádej. Nepřidávej knihovny navíc, pokud to není nutné.

Očekávaný základ: Next.js (App Router), TypeScript, pnpm, Supabase (Postgres, Auth, Storage), Resend pro e-maily. Pokud se Proficheck liší, rozhoduje Proficheck a ptej se.

## Struktura repa
**Jedno repo, jedna Next.js appka. Žádný Turborepo, žádné workspaces, dokud nevznikne mobilní appka (Expo).**

```
src/app/
  (marketing)/        landing /, ochrana soukromí, podmínky
  (app)/              dashboard prodejce (za přihlášením)
  s/[id]/             veřejná stránka výprodeje
  s/[id]/[n]/         detail položky
  api/v1/             privilegované operace (OG a sdílecí obrázky, e-maily, mazání po expiraci)
src/lib/
  supabase/           klienti (server, browser)
  shared/             typy, zod schémata, formátování CZK, sestavení zprávy do WhatsAppu / e-mailu
  i18n/cs.json        překlady
supabase/
  migrations/         schéma a RLS (Supabase CLI, žádné klikání v dashboardu)
```

- `src/lib/shared/` drž čisté: žádné importy z Next.js ani z Reactu, jen typy a funkce. Později se přesune do `packages/shared` jedním commitem (až přijde `apps/mobile`).
- Supabase typy generuj (`supabase gen types`) do jednoho souboru a importuj odevšud, nepiš je ručně.
- Env proměnné odděleně pro lokální a ostré prostředí. Klíč `service_role` nikdy do klientského kódu.

## Data a obsah
**Žádné CMS.** Data prodejců (výprodeje, položky, fotky, stavy) žijí v Supabase Postgres. Landing a právní texty jdou ze souborů a překladů (`cs.json`). Payload ani jiné CMS nepřidávat.

Komponenty dostávají data z typovaného modelu, nic nepsat natvrdo. Mock data ve fázi 1 mají stejný tvar jako DB model. Model (v kódu zůstává název `Sale`, v UI se tomu říká „výprodej“):
- **Profile** (id = auth user, jméno, kontakty)
- **Sale** (id = neuhodnutelný slug např. nanoid, owner_id, název, město, kontakty, expires_at, stav)
- **Item** (sale_id, č., název, popis, cena CZK, stav Volné / Rezervováno / Prodáno jako enum, „zdarma“)
- **ItemPhoto** (item_id, pořadí, alt, cesta v úložišti)

Pravidla schématu (platí už pro MVP):
- Víceuživatelské od začátku: každý výprodej a položka má `owner_id`, teď bude v `profiles` jediný řádek.
- **RLS od prvního dne:** vlastník čte a upravuje jen svoje; veřejnost čte jen publikované výprodeje přes jejich ID.
- **Registrace zavřená:** v Supabase Auth vypnout veřejné přihlašování, uživatel přidán ručně, přihlášení magic linkem. Otevření pro další lidi = přepnutí, ne přepis.
- Fotky v úložišti pod cestou `userId/saleId/itemId/…`, před nahráním zmenšené v prohlížeči (max cca 1600 px, WebP) a s hotovými thumbnaily.

## Design system (závazný)
Zdroj: `docs/design-system.md`. Tokeny jako CSS proměnné, žádné natvrdo psané barvy a rozměry v komponentách.
- Fonty (lokálně, latin + latin-ext): Funnel Display 700/800 verzálky, tracking −0,04 em (logo, nadpisy, ceny); Funnel Sans 400/600/700 (text).
- Paleta „Světlý beton“: concrete #E0DED8, card #EFEDE8, photo-placeholder #A5A39D, ink #111111, on-ink #F7F5F0, signal-red #F53843, jade #1F7A67, muted #5C5A55.
- Pravidla kontrastu (neporušovat):
  - červený text jen na kartě a od 24 px tučně
  - na betonu je cena v `ink` nebo v cenovce (červená výplň, text `ink`)
  - text na červené vždy `ink`
  - jade jen jako výplň s `on-ink`
- Logo: wordmark `garaway` (Funnel Display 800, malá písmena) + červený oblouk (garážový otvor). Použij soubor `garaway-logo-basic.svg`, nepřekreslovat. Favicon: „g“ s obloukem.
- Geometrie – **zaoblený slovník**: komponenta `Tile` (čtvrtkruhy, oblouky, půlkruhy, kruhy, pilulky, proužky; 8 dlaždic podle design-system.md), hairline linky + číslování (rejstřík), rohové značky (CropMarks) kolem velké fotky, cenovka (PriceTag) **se zaobleným rohem** a očkem, šipky ↗ ↘ jako SVG ikony. **Žádné úhlopříčky, seříznuté rohy ani paprsky.** Dlaždice používat jednotlivě a střídmě, ne jako hustou mozaiku.
- Tile = jednoduchá primitiva (kruh, oblouk, obdélník), každý prvek samostatná vrstva, aby šla animovat.
- Bez stínů a přechodů. Radiusy 3 / 6 px. Mezery 4–80 px (8 kroků). Mřížka 2 / 3 / 4 sloupce (mobil / 720 / 1040 px). Mikroanimace 120–200 ms. Vždy `prefers-reduced-motion`.
- **Grain / textura se zatím nepoužívá.** Nic nepřidávat, rozhodne se později.
- Komponenty: Button, Tag (Volné / Rezervováno / Prodáno / sleva), PriceTag, ItemCard, IndexRow, Headline, CropMarks, Tile, Loader. (Waitlist zatím NEPOUŽÍVAT.)
- Tón: současný, minimalistický, hravý, ne retro, ne bazar. Hravost nese cenovka, tagy, geometrie a copy, ne barvy.

## Texty a slovník (závazné, `docs/voice-and-copy.md`)
- **Garáž** = prostor prodejce (jeho profil). **Výprodej** = jedna akce s vlastním odkazem. V UI nepoužívat „sale“, „garage sale“ ani „prodejní stránka“.
- Claim **„Dej věcem druhý život“**. CTA **„Vytvoř svůj výprodej“**. Tlačítko kupujícího **„Mám zájem“**. Stavy **Volné / Rezervováno / Prodáno**.
- Tykání v celé appce. Ceny „350 Kč“, zdarma jako „Zdarma“. Bez vykřičníků a emoji v UI.
- Texty stavů (prázdný výprodej, vše prodáno, vypršelo, chyba fotky) přesně podle tabulky „Ano a ne“.
- Všechno v `cs.json`, žádné texty natvrdo v komponentách. Co v dokumentech chybí (sekce landingu mimo hero), navrhni v tónu dokumentu a **ukaž ke schválení před commitem**.

## Page loader a hero
Podle `assets/loader-reference.html` (přenést logiku a časy, ne kopírovat jako je). Průběh: beton → písmena loga + oblouk → ostatní písmena zmizí, „g“ a oblouk doprostřed → oblouk přes celou obrazovku → 8 proužků jako garážová vrata úplně nahoru → hero. Časy jsou v jedné tabulce `T`.
- **Hero je zatím přesně podle reference:** dva sloupce (text vlevo, 2×2 dlaždice Tile vpravo; na mobilu pod sebou), headline „Dej věcem druhý život“, podtitul „Nahraj věci, sdílej jeden odkaz, prodej.“, CTA „Vytvoř svůj výprodej“ ↗ (v referenci je staré znění, platí copy z `voice-and-copy.md`). Obsah naskakuje po zvednutí vrat, v dlaždici s obloukem se oblouk zvedne. Kreslená scéna garáže a mp4 mozaika se **nepoužívají** (odloženo).
- Loader jen při první návštěvě (zapamatovat v `localStorage` v `try/catch`, je technický a nic nesleduje; pokud Proficheck řeší souhlas jinak, převezmi), jen na landing page; na veřejné stránce výprodeje žádný nebo krátká verze do 1,5 s („g“ + oblouk). Při `prefers-reduced-motion` přeskočit.

## Rozhodnutí produktu (platí pro MVP)
- **MVP je pro osobní použití** (jeden uživatel). Nepřidávat registraci, limity, platby, moderaci, push, mobilní appku ani CMS, dokud o tom autor nerozhodne.
- CTA vede na přihlášení / vytvoření výprodeje.
- „Mám zájem“ **jen otevře WhatsApp (`wa.me`) nebo e-mail (`mailto:`), případně telefon** s předvyplněnou zprávou. Zájemci se **neukládají**, žádný pořadník, žádný účet kupujícího. Rezervováno / Prodáno nastavuje ručně prodejce. Předvyplněné zprávy píše kupující, proto neutrální a slušné.
- **Košík v rámci jednoho výprodeje:** kupující označí víc věcí, odešle se jedna zpráva se seznamem (č. položky, název, cena) a celkovou cenou v CZK.
- Zobrazení položek: mřížka karet do 24 položek, nad to výchozí rejstřík (IndexRow), uživatel přepíná.
- **Karta (ItemCard) = posuvná galerie, max 12 fotek**: šipky při hoveru (desktop), swipe (dotyk), stránkování (tečky/počítadlo), lazy-load. **Detail = libovolný počet fotek**, číslované náhledy.
- Ceny pevné, **slevy a „nabídni cenu“ se domyslí později** (v MVP jen tag „sleva“ bez logiky). Měna CZK.
- Jazyk: **UI texty od začátku v souboru překladů (cs), klíče bez natvrdo psaných textů v komponentách**. Angličtinu teď NEPSAT; jen ať je struktura připravená na `en`.
- Přesná adresa se na veřejné stránce neukazuje, jen město.
- **Sdílení (detail v `docs/sharing.md`, fáze 2):** prodejce sdílí buď **celou garáž (výprodej), nebo jednotlivou položku**. Panel „Sdílet“ v dashboardu jako ve Stravě: přejížděcí výběr layoutů (Story 9:16, příspěvek 4:5, čtverec 1:1), akce Sdílet / Uložit obrázek / Kopírovat odkaz. Layouty výprodeje jsou **bez cen**. Na veřejné stránce **jen „Kopírovat odkaz“**.
- **OG obrázky:** web (landing) zatím placeholder (logo + „g“ s obloukem na betonu); **položka** = grafické prvky (Tile, PriceTag, CropMarks) + název; **výprodej** = ilustrace (domyslí se později, zatím placeholder) + název. Generované na serveru v `api/v1/og`.

## Mock data (fáze 1)
- **Jeden placeholder** pro všechny fotky (plocha `photo-placeholder` s Tile nebo jednoduchým symbolem), žádné stock fotky.
- Dummy věci s českými názvy typu „Dummy věc 1“, ceny v CZK. Dvě sady: výprodej s ~12 a s ~30 položkami.
- V sadách musí být: jedna položka **Zdarma**, jedna **Rezervováno**, jedna **Prodáno**, jedna se 12+ fotkami (stejný placeholder opakovaně) a jedna bez fotky.

## Pravidla práce
- Mobile-first, návrh od 360 px; veřejná stránka běží v in-app prohlížeči FB/IG: žádné funkce vyžadující instalaci, Web Share jen jako vylepšení (vždy fallback „kopírovat odkaz“). Hover jen jako vylepšení, vše musí jít i dotykem.
- Po každé vizuální změně udělej screenshot ve 360 px a 1040 px a zkontroluj (diakritika ve fontech, kontrasty, zalamování).
- Veřejné stránky výprodejů: `noindex`. Každá položka má vlastní URL a OG náhled.
- Veřejnou stránku výprodeje cachovat a po změně stavu obnovit (on-demand revalidate), ať se na každé zobrazení nejde do DB.
- Stavy a okraje řešit vždy: prázdný výprodej, vypršelo, vše prodáno, jedna položka, položka zdarma, chyba fotky, načítání.
- Malé commity, popisné zprávy. Před větší změnou architektury se zeptej.
```

---

## B) První prompt pro Claude Code

```text
Přečti CLAUDE.md, docs/design-system.md a docs/voice-and-copy.md. Nejdřív si projdi repo Proficheck a potvrď mi v jedné odpovědi, jaký tech stack z něj přebíráme (framework, verze, správce balíčků, styling, DB/auth, lint/test) a jak řeší souhlas s cookies / úložištěm. CMS nepoužíváme, data jdou do Supabase. Pak založ projekt Garaway jako jedno repo se strukturou z CLAUDE.md.

Fáze 1 – jen frontend, mock data ve tvaru DB modelu (Profile, Sale, Item, ItemPhoto) podle sekce „Mock data“, bez backendu:
1. Design tokeny (CSS proměnné), lokální fonty Funnel Display + Funnel Sans, globální styly. Bez grainu.
2. Komponenty: Button, Tag, PriceTag (zaoblený roh), ItemCard (s posuvnou galerií, max 12 fotek), IndexRow, Headline, CropMarks, Tile (8 dlaždic), logo (garaway-logo-basic.svg), favicon „g“ + oblouk, ikony ↗ ↘.
3. Page loader podle assets/loader-reference.html (jen landing, jen při první návštěvě, reduced motion).
4. Landing page (/):
   - hero přesně podle loader-reference.html (text + 2×2 Tile), texty podle voice-and-copy.md
   - „Jak to funguje“ ve 3 očíslovaných krocích (nahraj → sdílej → prodej)
   - krátký blok čím jsme jiní: jeden odkaz, pořádek místo chaosu v komentářích, kupující bez registrace
   - patička: kontakt, ochrana soukromí
   - OG náhled: zatím jen statický placeholder (logo + „g“ s obloukem na betonu)
   - texty mimo hero a kroky navrhni v tónu voice-and-copy.md a ukaž mi je ke schválení před commitem
5. Veřejná stránka výprodeje (/s/[id]) z mock dat (~12 a ~30 položek):
   - hlavička: název, město, jméno prodejce, platnost s odpočtem, „X z Y volných“, tlačítko „Kopírovat odkaz“ (jediná sdílecí akce na veřejné stránce)
   - mřížka do 24 položek, nad to rejstřík, přepínač; filtr „jen volné“, řazení podle ceny
   - detail položky jako vlastní route (/s/[id]/[n]) s libovolným počtem fotek, popisem, stavem, cenou, „Kopírovat odkaz“
   - košík v rámci výprodeje (označení více věcí, spodní lišta s počtem a součtem, tlačítko „Mám zájem“ → výběr WhatsApp / e-mail / telefon s předvyplněnou zprávou: seznam položek + celková cena)
   - stavy Volné / Rezervováno / Prodáno (prodané dole, ztlumené, nejdou do košíku)
   - okrajové stavy z CLAUDE.md s texty z voice-and-copy.md
6. Texty přes překladový soubor (cs).

Po dokončení fáze 1 mi ukaž screenshoty (360 px, 1040 px) landing, výprodeje (mřížka), rejstříku, detailu a košíku. Fázi 2 nezačínej, dokud ji neodsouhlasím. Fáze 2 = backend na Supabase: migrace schématu s owner_id a RLS, přihlášení magic linkem se zavřenou registrací (jediný uživatel je autor), dashboard prodejce (vytvoření výprodeje, hromadný upload fotek se zmenšením v prohlížeči, správa stavů), sdílení podle docs/sharing.md (panel „Sdílet“ s layouty pro výprodej bez cen a pro položku, QR, OG obrázky položky a výprodeje v api/v1/og; nejdřív navrhni kompozici OG položky a ukaž ji).
```

---

## Poznámky
- **Proficheck:** jeho stack jsem při psaní zadání neviděl (v projektu není popsán a k repu nemám přístup), proto je v CLAUDE.md pokyn, aby si ho Claude Code přečetl přímo z repa a převzal.
- **Změna 13. 12. (sjednocení):** copy podle `voice-and-copy.md` (výprodej, garáž, CTA „Vytvoř svůj výprodej“, tykání); hero zatím podle `loader-reference.html` (scéna garáže odložena); bez CMS; grain se nepoužívá; mock data = jeden placeholder a dummy věci; do repa přibyly `voice-and-copy.md` a `sharing.md`.
- **Změna 13. 12. (architektura):** data prodejců jdou do Supabase s RLS, žádné CMS. MVP je pro osobní použití, ale schéma je víceuživatelské (owner_id, RLS, zavřená registrace), aby šlo později otevřít pro další lidi.
- **Změna 13. 12. (sdílení):** sdílení po vzoru Stravy s výběrem layoutů, celá garáž nebo položka, výprodej bez cen, veřejná stránka jen kopírování odkazu. Vše v `sharing.md`.
- **Struktura repa:** jedno repo, jedna Next.js appka s route groups; Turborepo a `apps/mobile` (Expo) až po ověření zájmu. `src/lib/shared/` držet bez závislosti na frameworku.
- **Odlišnost od původního plánu:** research doporučoval Next.js/SvelteKit + Supabase. Teď platí „stejný stack jako Proficheck“, takže původní doporučení přebije.
- **Pořadník vypadl z MVP**, protože zájemci se neukládají. Komponenta Waitlist v design systému zůstává, ale zatím se nepoužívá.
- **Checklist otevření pro další lidi:** zapnout registraci, limity (položky, fotky, výprodeje na uživatele) a mazání po expiraci, zásady soukromí + podmínky + formulář pro nahlášení obsahu, Turnstile + Sentry + analytika bez cookies, Supabase Pro + placený hosting + SPF/DKIM/DMARC pro Resend, ověření ochranné známky a domény Garaway, až pak Expo.
- **Otevřené (neblokuje fázi 1):** galerie na kartě podle Domeq/Rooom (reference není v projektu), doba uchování fotek po expiraci, ilustrace pro OG výprodeje, OG webu, grain, hero (případný návrat ke scéně garáže).