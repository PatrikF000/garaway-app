# Garaway – design system (stav k 13. 12. 2026)

Hotový design system je jako artefakt „Garaway design system“: https://claude.ai/artifact/MSC5jCNUroRxuLxZC1Be6m (logo, geometrie a loader v něm ještě neodpovídají tomuto souboru). Platí tento soubor.

## Kontext
- Název a doména: **Garaway**, garaway.app (doména koupená). Záloha názvu: Garazz.
- Webová appka + landing page. Zpočátku hlavně pro vlastní použití (nahrávání vlastních věcí, detail každé položky).
- **Bez CMS.** Obsah prodejců (výprodeje, položky, fotky, texty) je v databázi (Supabase), landing a právní texty jdou ze souborů a překladů. Komponenty berou data z typovaného modelu, nic není natvrdo.
- Texty a slovník: `voice-and-copy.md` (výprodej, garáž, tykání).
- Tón: současný, minimalistický, hravý, ne retro, ne bazar. Hravost nesou cenovka, tagy, geometrické tvary a copy, ne barvy.
- Reference: belgrade.klmln.com. Zamítnuto: ručně psané/stencil fonty, růžová, retro krémová + patkové, příliš zaoblené písmo, úhlopříčky a seříznuté rohy.

## Rozhodnuto (finální)
- **Fonty** (Google Fonts, soubory v systému, latin + latin-ext): Funnel Display 700/800 verzálky, tracking −0,04 em (logo, nadpisy, ceny); Funnel Sans 400/600/700 (text).
- **Paleta „Světlý beton“**: concrete #E0DED8, card #EFEDE8, photo-placeholder #A5A39D, ink #111111, on-ink #F7F5F0, signal-red #F53843, jade #1F7A67, muted #5C5A55 (šedý text, 5,1:1 na betonu).
- **Pravidla barev (kontrasty)**: červený text jen na kartě a od 24 px tučně (3,3:1); na betonu cena v `ink` nebo v cenovce (červená výplň, text `ink`); text na červené vždy `ink`; jade jen jako výplň s `on-ink`.
- **Mezery** 4–80 px (8 kroků), mřížka 2/3/4 sloupce (mobil/720/1040 px), radiusy 3 / 6 px, bez stínů a přechodů.
- **Pohyb**: mikroanimace 120–200 ms (tlačítko, změna stavu); větší animace (loader, hero, dlaždice) viz níže. Vždy respektovat `prefers-reduced-motion` (animace se přeskočí).

### Logo
- Wordmark `garaway` ve Funnel Display 800, malá písmena, tracking −0,04 em, za ním **červený (#F53843) oblouk** (garážový otvor): ≈ 0,32 em šířka × 0,30 em výška, spodek na účaří, horní strana půlkruh (poloměr = polovina šířky), mezera od „y“ ≈ 0,05 em.
- Soubor: `assets/garaway-logo-basic.svg` (písmena na křivkách, průhledné pozadí, ink na světlém).
- **Favicon / ikona: „g“ s obloukem** (monogram stejného složení jako ve fázi 3 loaderu). Zatím nenakresleno; další varianty (inverzní, dvouřádková) později.
- Zamítnuto: kulatá tečka, kostka se seříznutým rohem.

### Geometrie: zaoblený slovník
- Jen čtvrtkruhy, oblouky, půlkruhy, kruhy, pilulky a rovné proužky. **Žádné úhlopříčky, seříznuté rohy ani paprsky.**
- **Komponenta `Tile`** (čtvercový modul, 2–4 základní tvary, paleta Garaway, nejvýš jedna akcentní barva), 8 dlaždic:
  1. čtvrtkruh v rohu (ink)
  2. červený oblouk na ink s hairline vnitřním obloukem
  3. odstupňované vodorovné proužky
  4. devět teček, prostřední červená
  5. půlkruh s koncentrickými kruhy a červeným středem
  6. ink oblouk na červené
  7. koncentrické čtvrtkruhy (terč) v rohu
  8. pilulky (obrys, plná, červený puntík)
- **Vyřazeno**: úhlopříčné seříznutí, paprsky, diagonální proužky s kostkou, čtyři čtvrtkruhy do kříže. Dříve odložené: perforace, pravítko, mřížka, burst, blokové dlaždice.
- **Použití: jednotlivě po webu, ne jako hustá mozaika.** Roh fotky na kartě, placeholder bez fotky, prázdné a chybové stavy, banner, patička, generovaná obálka/avatar výprodeje z ID prodejce.
- **Animovatelnost**: dlaždice jsou jen z jednoduchých primitiv (kruh, oblouk, obdélník), každý prvek samostatná vrstva s vlastním transform originem. Výstup: SVG + CSS/WAAPI pro UI, mp4 jen pro kampaně.
- Mozaika 8×4 (mp4 smyčka) je **ponechaná jako rezerva** (404, patička, prázdný výprodej). Pro hero je moc hustá. V repu není.
- Další prvky systému: hairline linky + číslování (rejstřík), rohové značky `CropMarks` kolem velké fotky, šipky ↗ ↘ (SVG ikony).

### Hero (landing)
- **Zatím přesně podle `assets/loader-reference.html`:** dva sloupce (text vlevo, 2×2 dlaždice Tile vpravo; na mobilu pod sebou), headline, podtitul, CTA. Texty podle `voice-and-copy.md`.
- Kreslená scéna garáže je odložená, případný návrat později.

### Grain / textura (ZATÍM NEPOUŽÍVAT)
- **Rozhodnutí 13. 12.: grain se řeší později, v implementaci se nepoužívá.** Níže zůstává jen jako podklad.
- Uživatele láká jemná textura (grain) na plných barevných plochách. Nerozhodnuto, jaká a kde.
- **Čistě CSS varianty** (bez souborů a JS, `background-image` v data-URI nebo gradient, vrstva přes plochu `.grain`):
  - A: jemné zrno (SVG `feTurbulence` jako statické pozadí, černé s průhledností ~0,28; na tmavých plochách inverzní)
  - B: tiskové flíčky (stejný princip, prahováno na řídké větší skvrnky, ~0,35)
  - C: půltónové tečky (`radial-gradient`, mřížka 5 px, ~0,22)
- Návrh: **C**, protože se nejméně bije s pravidlem „ne retro“ a je rodina s dlaždicemi. Alternativa B pro víc osobnosti. První náhodný pixelový šum (po jednom pixelu, `overlay`) zamítnut, vypadal digitálně.
- **Kde ano**: plné barevné plochy (dlaždice, banner, červená plocha v loaderu, velké bloky v patičce). **Kde ne**: text, fotky, tlačítka, tagy, cenovka, celé pozadí stránky.
- Statické (animované zrno jen případně v loaderu/hero). Při doladění: token (třída `grain`, intenzita jako proměnná) a výjimka v pravidle „bez přechodů“ pro C (tečky jsou vzor, ne plynulý přechod).

### Cenovka (`PriceTag`)
**Zaoblený roh** (původní seříznutý roh zamítnut), zůstává očko. Přesný radius doladit v návrhu komponenty.

### Page loader (hotová ukázka: https://claude.ai/artifact/6d8zybLbJEwKt9yAgJdtSo, referenční kód `assets/loader-reference.html`)
Průběh (~7 s celkem):
1. Betonová plocha (500 ms).
2. Písmena loga naskočí zespodu po jednom, poté naroste oblouk (~2 s).
3. Ostatní písmena odjedou dolů, „g“ a oblouk se přesunou doprostřed (sloučí se do monogramu) a zvětší se (~1,25 s), krátká pauza.
4. Oblouk se rozšíří přes celou obrazovku (1 s).
5. Červená plocha chvíli stojí, objeví se linky proužků, 8 proužků se postupně a úplně zvedne nahoru jako garážová vrata (~1,15 s + 70 ms odstup, každý proužek odjede mimo obrazovku).
6. Hero (obsah naskakuje, v dlaždicích se zvedne oblouk).
- Časy jsou v kódu v jedné tabulce `T`.
- Zobrazit **jen při první návštěvě** (zapamatovat v `localStorage` v `try/catch`; je technický a nic nesleduje; pokud Proficheck řeší souhlas jinak, převzít). Při `prefers-reduced-motion` přeskočit.
- **Na veřejné stránce výprodeje** (in-app prohlížeč FB/IG) loader nebo žádný, nebo jen krátká verze do 1,5 s („g“ + oblouk). Dlouhá verze jen na landing page.

### Karty a galerie (ItemCard)
- Karta: **posuvná galerie** uvnitř (max 12 fotek), na desktopu při hoveru šipky, na dotyku swipe, **stránkování (tečky/počítadlo)**, v duchu Airbnb. Uživatel zmiňuje podobnou kartu „Rooom“ v projektu Domeq (reference není k dispozici).
- Detail položky: **libovolný počet fotek**, číslované náhledy.
- Fotky lazy-load; první vždy hned.

## Rozhodnuto k zobrazení a kontaktu (výchozí, lze změnit)
1. **Mřížka vs rejstřík**: mřížka karet s velkými fotkami (2/3/4 sloupce); když je položek víc než 24, výchozí zobrazení je rejstřík (kompaktní řádky s číslem, názvem, cenou a stavem). Uživatel může vždy přepnout.
2. **Kontakt**: WhatsApp / telefon / e-mail. Tlačítko „Mám zájem“ otevře výběr s předvyplněnou zprávou s čísly položek a celkovou cenou.
3. **Ceny**: pevné. **Slevy a „navrhni cenu“ se domyslí později** (v MVP jen tag „sleva“ bez logiky).

## Otevřené otázky
1. **Grain**: zda ho vůbec použít, která varianta (A/B/C) a na jakých plochách. Viz sekce „Grain / textura“.

## Další kroky
- Nakreslit favicon „g“ + oblouk.
- Doladit grain (viz výše) a případně přidat do loaderu a dlaždic.
- Návrh obrazovek: landing, stránka výprodeje, detail položky, správa (upload).
- Ověřit, že se fonty vykreslují s diakritikou ve všech prohlížečích.
- Chybí ještě: pole formuláře (input), prázdné a načítací stavy, tmavý režim (zatím záměrně není).
