# Plán: Garaway MVP, fáze 1 (frontend s mock daty) → fáze 2 (Supabase, dashboard, sdílení)

Zdroje pravdy: `CLAUDE.md`, `docs/design-system.md`, `docs/voice-and-copy.md`, `docs/sharing.md`, `assets/loader-reference.html`, `assets/garaway-logo-basic.svg`. Tento soubor je **řídicí plán**: kroky, agenti, prompty, kontrolní body. Co a jak vypadá, říkají dokumenty výše; tady se jen řídí pořadí a práce.

## Kontext
| | Kde | Role |
|---|---|---|
| Garaway | `/Users/patrik/DevProjects_local/Garaway` | Cíl, pracuje se jen tady |
| Proficheck | `/Users/patrik/DevProjects_local/Artstay/proficheck-web` | Vzor stacku, **jen čtení** |
| Podklady | `CLAUDE.md` (kořen), `docs/`, `assets/` | Závazné, needitovat bez pokynu |

- Fáze 1 = jen frontend, mock data ve tvaru DB modelu (Profile, Sale, Item, ItemPhoto). Končí screenshoty 360 a 1040 px.
- Fáze 2 = Supabase (schéma s `owner_id` a RLS, magic link, zavřená registrace), dashboard prodejce, sdílení podle `sharing.md`.
- **Fáze 2 se nezačíná, dokud fázi 1 neodsouhlasím (K4).**

## Pravidla (platí pro všechny prompty)
- Bez potvrzení **necommitovat do `main`, nepushovat, nenasazovat**. Práce na větvi `faze-1` / `faze-2`, malé commity s popisnou zprávou jsou na větvi v pořádku.
- `.env*` nikdy nečíst ani nekopírovat. Klíč `service_role` nikdy do klientského kódu.
- Žádné texty natvrdo v komponentách, vše v `src/lib/i18n/cs.json`. Žádné natvrdo psané barvy a rozměry, jen CSS proměnné z tokenů.
- Nepřidávat knihovny navíc, pokud nejsou nutné; nové závislosti vypsat ve výstupu.
- `npx tsc --noEmit` po každém kroku; `lint` + `build` jednou na konci skupiny.
- Po každé vizuální změně screenshot 360 px a 1040 px (diakritika, kontrasty, zalamování).
- Odškrtávat přes `sed` v tomto souboru, nepřepisovat celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor mezi dokumenty, nová knihovna, změna architektury): nedělat, zapsat do „Otevřené otázky“ na konci a pokračovat.
- Subagent vrací max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.

## Agenti a modely (souhrn)
| Typ práce | Kdo | Model | Proč |
|---|---|---|---|
| Průzkum cizího repa | `Explore` | – | Jen čtení, vrací závěr, ne soubory |
| Návrh architektury (schéma, RLS, cache) | `Plan` | – | Jednou na začátku fáze 2, výstup je plán ke schválení |
| Mechanické kroky (typy, mock data, okrajové stavy) | `general-purpose` | Haiku | Málo rozhodování |
| Komponenty, stránky, dashboard, API | `general-purpose` | Sonnet | Běžná implementace s čerstvým kontextem |
| Loader + hero, OG kompozice, sdílecí panel | **hlavní session** | Opus | Jemná vizuální práce, výsledek je potřeba vidět a ladit |
| Ověření a screenshoty | **hlavní session** | – | Levnější, výsledek je potřeba vidět |
| Kontrola kódu | `/code-review` | – | Na konci každé fáze |
| Kontrola bezpečnosti | `/security-review` | – | Po RLS/auth, po uploadu, na konci fáze 2 |

Pořadí uvnitř fáze je **sériové**, kroky sahají na společné soubory. Paralelně smí běžet jen to, co je v tabulce kroků označené ∥.

---

## FÁZE 0 – Příprava (já, bez agentů)
- [x] Založit složku repa Garaway, `git init`, větev `faze-1`
- [x] Do kořene `CLAUDE.md`, do `docs/` všechny čtyři dokumenty + tento plán, do `assets/` logo a `loader-reference.html`
- [x] Doplnit do tabulky „Kontext“ cestu k Proficheck a ověřit, že je čitelná ze session
- [x] Mít po ruce screenshot tool (Playwright nebo prohlížeč, podle Proficheck)

---

## FÁZE 1 – Frontend s mock daty

### Tasky a agenti
| # | Krok | Agent | Model | Vstup | Výstup | Hotovo, když |
|---|---|---|---|---|---|---|
| F1.0 | Průzkum Proficheck | `Explore` | – | repo Proficheck | `docs/STACK.md` | Stack, verze, lint/test, cookies vyplněné, nic nehádáno |
| **K1** | **Stop – schválení stacku** | já | | `STACK.md` | | Odsouhlaseno |
| F1.1 | Kostra projektu | hlavní session | Sonnet | `STACK.md`, CLAUDE.md | Next.js appka, struktura složek | `tsc`, `lint`, `build` prochází, prázdné routy existují |
| F1.2 | Model, mock data, `lib/shared` | `general-purpose` | Haiku | CLAUDE.md „Data“ + „Mock data“ | typy, zod, CZK, zpráva, 2 sady dat | Testy `lib/shared` zelené, sady mají všechny povinné případy |
| F1.3 | Tokeny, fonty, globální styly | `general-purpose` | Sonnet | design-system.md | CSS proměnné, lokální fonty | Stránka `/dev/ui` ukazuje paletu a písma s diakritikou |
| F1.4 | Základní komponenty | `general-purpose` | Sonnet | design-system.md | Button, Tag, PriceTag, Headline, CropMarks, Tile ×8, ikony, logo, favicon | Vše na `/dev/ui`, screenshoty 360/1040 |
| F1.5 | ItemCard s galerií + IndexRow | `general-purpose` | Sonnet | F1.4, CLAUDE.md „Rozhodnutí“ | 2 komponenty | Swipe, šipky, tečky, lazy-load, max 12 fotek, karta bez fotky |
| **K2** | **Stop – kontrola komponent** | já | | screenshoty `/dev/ui` | | Odsouhlaseno nebo seznam úprav |
| F1.6 | Loader + hero | **hlavní session** | Opus | loader-reference.html | Loader, hero | Časy v tabulce `T`, jen 1. návštěva, reduced motion přeskočí |
| F1.7 | Landing (zbytek) + návrh textů | hlavní session | Sonnet | voice-and-copy.md | Sekce, patička, právní stránky (kostra), statický OG | Návrh textů vypsaný ke schválení, **necommitovat** texty |
| **K3** | **Stop – schválení textů landingu** | já | | návrh textů | | Texty zapsané v `cs.json` |
| F1.8 | Veřejná stránka výprodeje | `general-purpose` | Sonnet | F1.2, F1.5 | `/s/[id]` | Hlavička, mřížka ≤24, rejstřík >24, přepínač, filtr, řazení |
| F1.9 | Detail položky | `general-purpose` | Sonnet | F1.8 | `/s/[id]/[n]` | Libovolně fotek, číslované náhledy, kopírovat odkaz |
| F1.10 | Košík a „Mám zájem“ | `general-purpose` | Sonnet | F1.2 (sestavení zprávy) | lišta košíku, výběr kanálu | WhatsApp / e-mail / telefon s předvyplněnou zprávou a součtem |
| F1.11 | Okrajové stavy, noindex, OG placeholder ∥ | `general-purpose` | Haiku | voice-and-copy.md „Ano a ne“ | stavy | Všech 7 stavů vidět na mock datech |
| F1.12 | Ověření a screenshoty | hlavní session | – | vše | `screenshots/faze-1/` | `tsc`, `lint`, `build`, matice screenshotů hotová |
| F1.13 | `/code-review` | skill | – | diff `faze-1` | nálezy | Opravené nebo zapsané do „Otevřené otázky“ |
| **K4** | **Stop – schválení fáze 1** | já | | screenshoty | | Merge `faze-1` do `main`, začíná fáze 2 |

F1.11 smí běžet paralelně s F1.9 (jiné soubory). Vše ostatní sériově.

### Jak prompty používat
Každý blok níže je hotový k vložení do **hlavní session** Claude Code, jedním kopírováním. U subagentních kroků už obsahuje šablonu s pravidly a hlavní session subagenta spustí sama. U kroků „hlavní session“ si před vložením přepni model, je-li uvedený. Víc kroků smí běžet v jedné session za sebou; novou otevři po kontrolním bodu nebo při plném kontextu.

### Konkrétní prompty

**F1.0 – Průzkum Proficheck** · subagent `Explore` · vkládáš do hlavní session
```text
Spusť subagenta Explore (thoroughness: very thorough) s tímto zadáním. Výsledek (docs/STACK.md) zapiš ty, Explore jen čte.
---
Projdi repo Proficheck v <cesta k repu Proficheck>. Jen čti, nic neměň.
Zjisti a zapiš do docs/STACK.md v repu Garaway (max 60 řádků, tabulka + poznámky):
- framework a přesná verze, router, React verze, TypeScript konfigurace (strict, paths)
- správce balíčků a verze Node (engines, .nvmrc)
- styling (CSS Modules / Tailwind / jiné), jak jsou řešené tokeny a fonty
- DB a auth vrstva (Supabase? klienti server/browser, middleware), generování typů
- e-maily (Resend?), validace (zod?), i18n knihovna
- lint, formátování (ESLint, Prettier, Biome), testy (Vitest/Jest/Playwright), CI
- struktura složek a konvence pojmenování (soubory, komponenty, exporty)
- souhlas s cookies a úložištěm: řeší ho? jak? (kvůli localStorage u loaderu)
- skripty v package.json (dev, build, lint, test, typecheck)
Rozdíly proti očekávání v CLAUDE.md (Next.js App Router, TS, pnpm, Supabase, Resend) zvýrazni.
Nic nehádej: co z repa nevyčteš, napiš jako „nezjištěno“. Nečti .env*.
---
```

**K1 – já:** projdu `STACK.md`, potvrdím nebo upravím. Rozdíly proti CLAUDE.md rozhoduji já.

**F1.1 – Kostra** · hlavní session
```text
Krok F1.1: Kostra. Udělej sám v hlavní session, bez subagenta. Řiď se CLAUDE.md a pravidly v docs/PLAN-PROMPTY.md.

Podle docs/STACK.md založ Next.js projekt Garaway 1:1 se stackem Proficheck (stejné verze, správce balíčků, lint, formátování, tsconfig, skripty). Strukturu složek vezmi z CLAUDE.md „Struktura repa“: route groups (marketing), (app), s/[id], s/[id]/[n], api/v1, src/lib/{supabase,shared,i18n}, supabase/migrations.
Routy zatím jen jako prázdné stránky. src/lib/i18n/cs.json s prázdnou strukturou klíčů a helperem t(), připraveným na en (angličtinu nepiš).
Supabase klienty ani balíčky ve fázi 1 nepřidávej, pokud je neodsouhlasím (složka může zůstat prázdná s README).
Na konci tsc, lint, build. Commit na větev faze-1. Vrať seznam závislostí a skriptů.

Na konci odškrtni „- [ ] F1.1“ v checklistu docs/PLAN-PROMPTY.md přes sed. Žádný push ani deploy. Nečti .env*.
```

**F1.2 – Model, mock data, `lib/shared`** · subagent `general-purpose`, Haiku · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: haiku) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.2: Model, mock data, `lib/shared`.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

V src/lib/shared/ (bez importů z Next.js a Reactu) vytvoř:
- typy Profile, Sale, Item, ItemPhoto přesně podle CLAUDE.md „Data a obsah“ (stav položky jako enum volne/rezervovano/prodano, příznak zdarma, ceny v CZK jako celá čísla, Sale.id jako nanoid-like slug, expires_at, owner_id všude, kde ho schéma bude mít)
- zod schémata ke všem typům
- formatCzk(cena, zdarma) → „350 Kč“ / „Zdarma“ (texty z cs.json předávej parametrem, ne import)
- buildInterestMessage(sale, items, kanal) → text zprávy (seznam: č., název, cena; celková cena) a URL pro wa.me, mailto: a tel:; zpráva neutrální a slušná, tykání, šablona v cs.json
Mock data do src/mocks/ (mimo shared): dvě sady, ~12 a ~30 položek, „Dummy věc N“. Povinně: 1× Zdarma, 1× Rezervováno, 1× Prodáno, 1× s 12+ fotkami (stejný placeholder), 1× bez fotky. Navíc sada s prázdným výprodejem, s vypršelým a s vše prodáno (pro F1.11).
Pokud STACK.md uvádí test runner, napiš testy pro formatCzk a buildInterestMessage (diakritika v URL, součet, zdarma).

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.2/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.2“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F1.3 – Tokeny a fonty** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.3: Tokeny a fonty.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Podle docs/design-system.md: tokeny jako CSS proměnné (paleta Světlý beton, mezery 8 kroků 4–80 px, radiusy 3/6, mřížka 2/3/4 sloupce na 0/720/1040 px, časy mikroanimací 120–200 ms), lokální fonty Funnel Display 700/800 a Funnel Sans 400/600/700 (latin + latin-ext, způsobem podle STACK.md), globální styly, prefers-reduced-motion. Bez stínů, přechodů a grainu.
Udělej dev stránku /dev/ui (jen mimo produkci, noindex) se vzorníkem barev a písem včetně „ĚŠČŘŽÝÁÍÉŮÚ ěščřžýáíéůú 350 Kč“. Screenshot 360 a 1040 px.

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.3/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.3“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F1.4 – Základní komponenty** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.4: Základní komponenty.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Podle docs/design-system.md udělej: Button, Tag (Volné / Rezervováno / Prodáno / sleva), PriceTag (zaoblený roh + očko, červená výplň, text ink), Headline, CropMarks, Tile (8 dlaždic, každý prvek samostatná vrstva s transform-origin, jen kruh/oblouk/obdélník), ikony ↗ ↘ jako SVG, Logo ze souboru assets/garaway-logo-basic.svg (nepřekreslovat), favicon „g“ s obloukem (navrhni podle popisu loaderu fáze 3 a ukaž).
Pravidla kontrastu z design-system.md dodrž (červený text jen na kartě od 24 px tučně; text na červené ink; jade jen výplň s on-ink). Žádné úhlopříčky ani seříznuté rohy. Waitlist nedělej.
Všechny komponenty a stavy přidej na /dev/ui. Screenshot 360 a 1040 px.

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.4/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.4“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F1.5 – ItemCard a IndexRow** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.5: ItemCard a IndexRow.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

ItemCard = posuvná galerie max 12 fotek: šipky jen při hoveru na desktopu, swipe na dotyku (bez knihovny, pokud to jde rozumně; jinak zapiš návrh), stránkování tečkami nebo počítadlem, lazy-load, placeholder photo-placeholder s Tile, karta bez fotky musí vypadat dobře. Na kartě č. položky, název, PriceTag nebo „Zdarma“, Tag stavu, zaškrtnutí do košíku (zatím jen prop). Prodané ztlumené.
IndexRow = řádek rejstříku: číslo, název, cena, stav, hairline linka.
Přidej na /dev/ui s mock daty (12+ fotek, bez fotky, zdarma, prodáno). Screenshot 360 a 1040 px.

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.5/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.5“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**K2 – já:** projdu `/dev/ui`. Úpravy pošlu jako jeden prompt hlavní session.

**F1.6 – Loader a hero** · hlavní session, přepni na Opus (`/model`) před vložením
```text
Krok F1.6: Loader a hero. Udělej sám v hlavní session, bez subagenta. Řiď se CLAUDE.md a pravidly v docs/PLAN-PROMPTY.md.

Přečti assets/loader-reference.html celý. Přenes logiku a časy (jedna tabulka T), ne kód 1:1: beton → písmena loga + oblouk → ostatní písmena zmizí, „g“ a oblouk doprostřed → oblouk přes celou obrazovku → 8 proužků jako garážová vrata nahoru → hero.
Hero přesně podle reference: dva sloupce (text vlevo, 2×2 Tile vpravo, na mobilu pod sebou), texty z voice-and-copy.md (Dej věcem druhý život / Nahraj věci, sdílej jeden odkaz, prodej. / Vytvoř svůj výprodej ↗), obsah naskakuje po zvednutí vrat, v dlaždici s obloukem se oblouk zvedne.
Loader jen na landingu a jen při první návštěvě (localStorage v try/catch, nebo podle toho, jak Proficheck řeší souhlas, viz STACK.md), při prefers-reduced-motion přeskočit. Bez scény garáže a mp4.
Natoč krátký záznam nebo sérii screenshotů průběhu a finální hero v 360 a 1040 px.

Na konci odškrtni „- [ ] F1.6“ v checklistu docs/PLAN-PROMPTY.md přes sed. Žádný push ani deploy. Nečti .env*.
```

**F1.7 – Zbytek landingu** · hlavní session, přepni na Sonnet (`/model`) před vložením
```text
Krok F1.7: Zbytek landingu. Udělej sám v hlavní session, bez subagenta. Řiď se CLAUDE.md a pravidly v docs/PLAN-PROMPTY.md.

Landing pod hero: „Jak to funguje“ ve 3 očíslovaných krocích (nahraj → sdílej → prodej), blok čím jsme jiní (jeden odkaz, pořádek místo chaosu v komentářích, kupující bez registrace), patička (kontakt, ochrana soukromí, podmínky). Kostry stránek ochrana soukromí a podmínky v (marketing). Statický OG placeholder pro web (logo + „g“ s obloukem na betonu, 1200×630). CTA vede na /prihlaseni (zatím prázdná stránka).
Texty mimo hero navrhni v tónu voice-and-copy.md (tykání, stručně, bez vykřičníků a emoji) a vypiš mi je jako tabulku klíč → text. Do cs.json je zapiš až po mém schválení; do té doby necommituj.
Screenshot 360 a 1040 px.

Na konci odškrtni „- [ ] F1.7“ v checklistu docs/PLAN-PROMPTY.md přes sed. Žádný push ani deploy. Nečti .env*.
```

**K3 – já:** schválím nebo upravím texty, pak commit.

**F1.8 – Veřejná stránka výprodeje** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.8: Veřejná stránka výprodeje.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Stránka /s/[id] z mock dat (sada 12 i 30 položek). Hlavička: název, město (nikdy adresa), jméno prodejce, platnost s odpočtem, „X z Y volných“, tlačítko „Kopírovat odkaz“ (Web Share jen jako vylepšení, vždy fallback kopírování; jediná sdílecí akce). Do 24 položek výchozí mřížka ItemCard, nad 24 výchozí rejstřík IndexRow, přepínač mezi nimi. Filtr „jen volné“, řazení podle ceny. Prodané dole a ztlumené. noindex. Krátký loader do 1,5 s nebo žádný.
Musí fungovat v in-app prohlížeči FB/IG (nic, co vyžaduje instalaci; hover jen jako vylepšení).
Screenshot 360 a 1040 px: mřížka (12), rejstřík (30).

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.8/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.8“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F1.9 – Detail položky** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.9: Detail položky.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Route /s/[id]/[n]: velká fotka v CropMarks, libovolný počet fotek s číslovanými náhledy, popis, stav, cena (PriceTag / Zdarma), přidat do košíku, „Kopírovat odkaz“, zpět na výprodej. Položka bez fotky s Tile placeholderem. noindex, vlastní metadata (OG zatím statický placeholder).
Screenshot 360 a 1040 px pro položku s 12+ fotkami a bez fotky.

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.9/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.9“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F1.10 – Košík a „Mám zájem“** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.10: Košík a „Mám zájem“.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Košík v rámci jednoho výprodeje (stav v klientu, přežije přechod mezi výprodejem a detailem; volitelně sessionStorage v try/catch). Spodní lišta: počet věcí, součet v CZK, tlačítko „Mám zájem“. Rezervované a prodané nejdou přidat. „Mám zájem“ otevře výběr kanálu podle kontaktů prodejce: WhatsApp (wa.me), e-mail (mailto:), telefon (tel:), zpráva z buildInterestMessage. Nic se neukládá na server.
Funguje i pro jednu položku bez košíku (Mám zájem přímo z detailu). Screenshot 360 a 1040 px se 3 věcmi v košíku a otevřeným výběrem kanálu.

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.10/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.10“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F1.11 – Okrajové stavy** · subagent `general-purpose`, Haiku · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: haiku) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 1, krok F1.11: Okrajové stavy.
Řiď se CLAUDE.md, docs/design-system.md, docs/voice-and-copy.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Na /s/[id] a /s/[id]/[n] ošetři: prázdný výprodej, vše prodáno, vypršelo, jedna položka, položka zdarma, chyba fotky, načítání (skeleton bez přechodů a stínů). Texty přesně podle tabulky „Ano a ne“ ve voice-and-copy.md, přes cs.json. Neexistující výprodej / položka → 404 v tónu appky (text navrhni a zapiš do Otevřených otázek). Tile jako ilustrace prázdných a chybových stavů, střídmě.
Screenshot 360 px každého stavu.

Obecně:
- Texty jen přes src/lib/i18n/cs.json, barvy a rozměry jen přes CSS proměnné z tokenů.
- Data ber z mock dat v typovaném modelu, nic natvrdo.
- Na konci `npx tsc --noEmit`. U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-1/F1.11/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F1.11“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F1.12 – Ověření** · hlavní session
```text
Krok F1.12: Ověření. Udělej sám v hlavní session, bez subagenta. Řiď se CLAUDE.md a pravidly v docs/PLAN-PROMPTY.md.

Spusť tsc, lint, build (a testy, pokud jsou). Projdi grepem: žádné natvrdo psané barvy (#xxx mimo tokeny), žádné české texty v .tsx mimo cs.json, žádné „sale“/„garage sale“/„prodejní stránka“ v UI textech, žádné vykřičníky a emoji v cs.json.
Screenshoty 360 a 1040 px do screenshots/faze-1/final/: landing (po loaderu), výprodej mřížka, rejstřík, detail, košík s výběrem kanálu, 3 okrajové stavy. Zkontroluj diakritiku, kontrasty a zalamování; problémy oprav nebo vypiš.

Na konci odškrtni „- [ ] F1.12“ v checklistu docs/PLAN-PROMPTY.md přes sed. Žádný push ani deploy. Nečti .env*.
```

**F1.13 – Kontrola kódu** · `/code-review` v hlavní session
```text
/code-review high faze-1
```
Pak vlož:
```text
Oprav nálezy z /code-review, které jsou jasné. Sporné zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md. Na konci tsc, lint, build a odškrtni „- [ ] F1.13“ přes sed.
```

**K4 – Stop, schválení fáze 1 (já):** projdu screenshoty a lokální běh. Po schválení merge `faze-1` → `main`, případně preview deploy. Teprve pak fáze 2.

---

## FÁZE 2 – Supabase, dashboard, sdílení
Větev `faze-2` z `main` po K4. Lokální Supabase přes CLI, schéma jen migracemi, nic klikané v dashboardu (kromě vypnutí registrace a přidání uživatele, viz „Úkoly pro tebe“).

### Tasky a agenti
| # | Krok | Agent | Model | Vstup | Výstup | Hotovo, když |
|---|---|---|---|---|---|---|
| F2.0 | Návrh backendu | `Plan` | – | CLAUDE.md, sharing.md, kód fáze 1 | `docs/PLAN-FAZE-2.md` | Schéma, RLS, storage, auth, cache, API popsané, otevřené body vypsané |
| **K5** | **Stop – schválení návrhu** | já | | `PLAN-FAZE-2.md` | | Odsouhlaseno |
| F2.1 | Migrace schématu + RLS + typy | `general-purpose` | Sonnet | PLAN-FAZE-2 | `supabase/migrations/*`, generované typy | `supabase db reset` čistě, RLS testy zelené |
| F2.2 | `/security-review` RLS | skill | – | migrace | nálezy | Bez otevřených vysokých nálezů |
| F2.3 | Přihlášení magic linkem | `general-purpose` | Sonnet | F2.1 | `/prihlaseni`, ochrana (app) | Neznámý e-mail se nepřihlásí, (app) bez session přesměruje |
| F2.4 | Veřejná stránka ze Supabase | `general-purpose` | Sonnet | F2.1, stránky fáze 1 | data místo mocků, cache | Jen publikované výprodeje, revalidace po změně, mocky jen v dev/testech |
| F2.5 | Dashboard: výprodeje a položky | `general-purpose` | Sonnet | F2.3 | (app) CRUD | Vytvořit / upravit / publikovat výprodej, položky, stavy |
| F2.6 | Hromadný upload fotek | `general-purpose` | Sonnet | F2.5 | upload + storage policies | Zmenšení v prohlížeči ~1600 px WebP + thumbnail, cesta userId/saleId/itemId |
| F2.7 | `/security-review` + `/code-review` | skill | – | diff F2.1–F2.6 | nálezy | Opraveno nebo zapsáno |
| **K6** | **Stop – test na reálných věcech** | já | | preview / lokál | | Založím reálný výprodej, otestuji na mobilu |
| F2.8 | Kompozice OG položky | **hlavní session** | Opus | sharing.md | návrh 1200×630 | Ukázáno ke schválení (s fotkou i bez fotky) |
| **K7** | **Stop – schválení OG kompozice** | já | | návrh | | Odsouhlaseno |
| F2.9 | OG endpoint + QR | `general-purpose` | Sonnet | F2.8 | `api/v1/og` | type=web/sale/item, layout, format, PNG, cache dle ID + stavu |
| F2.10 | Panel „Sdílet“ s layouty | **hlavní session** | Opus | sharing.md, F2.9 | panel v dashboardu | 7 layoutů, 3 formáty, Sdílet / Uložit / Kopírovat, fallbacky |
| F2.11 | Ověření, screenshoty, `/security-review`, `/code-review` | hlavní session | – | vše | `screenshots/faze-2/` | tsc, lint, build, testy, matice screenshotů |
| **K8** | **Stop – schválení fáze 2 a nasazení** | já | | | | Merge, produkční deploy jen na můj pokyn |

### Jak prompty používat
Každý blok níže je hotový k vložení do **hlavní session** Claude Code, jedním kopírováním. U subagentních kroků už obsahuje šablonu s pravidly a hlavní session subagenta spustí sama. U kroků „hlavní session“ si před vložením přepni model, je-li uvedený. Víc kroků smí běžet v jedné session za sebou; novou otevři po kontrolním bodu nebo při plném kontextu.

### Konkrétní prompty

**F2.0 – Návrh backendu** · subagent `Plan` · vkládáš do hlavní session
```text
Spusť subagenta Plan s tímto zadáním. Návrh od něj zapiš do docs/PLAN-FAZE-2.md ty, Plan jen čte a navrhuje.
---
Navrhni backend Garaway pro fázi 2 a zapiš ho do docs/PLAN-FAZE-2.md (max 150 řádků). Vstup: CLAUDE.md („Data a obsah“, „Rozhodnutí produktu“), docs/sharing.md, typy v src/lib/shared a stránky z fáze 1. Stack podle docs/STACK.md.
Pokryj:
1. Tabulky profiles, sales, items, item_photos: sloupce, typy, enum stavu položky, příznak zdarma, owner_id u sales i items, sales.id jako neuhodnutelný slug, expires_at, stav výprodeje (koncept / publikováno), indexy, číslování položek v rámci výprodeje.
2. RLS: vlastník čte a upravuje jen svoje; anonym čte jen publikované výprodeje přes ID (a jejich položky a fotky), bez možnosti výpisu všech výprodejů. Testy RLS (pgTAP nebo SQL skript přes supabase test db).
3. Storage: bucket, cesta userId/saleId/itemId/…, policies, thumbnaily, veřejné vs. podepsané URL.
4. Auth: magic link, zavřená registrace (config.toml enable_signup=false + ruční přidání uživatele), trigger na vytvoření profiles, middleware pro (app).
5. Čtení veřejné stránky s cache a on-demand revalidate po změně stavu / ceny / názvu.
6. api/v1: co tam patří (OG, sdílecí obrázky), co ne; mazání po expiraci jen popsat, neimplementovat (patří k otevření pro další lidi).
7. Pořadí migrací a seed pro lokální vývoj (z mock dat fáze 1).
8. Otevřené otázky k rozhodnutí.
Nic neimplementuj.
---
```

**K5 – já:** schválím `PLAN-FAZE-2.md`.

**F2.1 – Migrace a RLS** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 2, krok F2.1: Migrace a RLS.
Řiď se CLAUDE.md, docs/PLAN-FAZE-2.md (schválený návrh), docs/sharing.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Podle schváleného docs/PLAN-FAZE-2.md: přidej Supabase do projektu způsobem podle STACK.md, inicializuj lokální Supabase (supabase init), napiš migrace pro tabulky, enumy, indexy, RLS policies, storage bucket a policies, trigger pro profiles. config.toml: enable_signup = false. Seed z mock dat fáze 1 (jeden profil).
Vygeneruj typy (supabase gen types) do jednoho souboru a napoj typy v src/lib/shared na ně, ať se nic nepíše dvakrát.
Napiš RLS testy: vlastník vidí svoje, cizí uživatel nevidí nic, anonym vidí jen publikovaný výprodej přes ID, anonym nevidí koncept, anonym nemůže zapisovat.
Ověř: supabase db reset projde, testy zelené, tsc.

Obecně:
- Schéma jen migracemi v supabase/migrations, typy jen generované (supabase gen types), nikdy ručně.
- service_role jen v serverovém kódu v api/v1, nikdy v klientu. Žádné tajné hodnoty do repa ani do .env.example.
- Na konci `npx tsc --noEmit` (a testy, pokud se krok týká DB nebo RLS). U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-2/F2.1/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F2.1“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F2.2 – Bezpečnost RLS** · `/security-review` v hlavní session
```text
/security-review
```
Pak vlož:
```text
Zkontroluj nálezy /security-review se zaměřením na RLS policies, storage policies, únik service_role do klienta a možnost, aby anonym vypsal cizí nebo nepublikované výprodeje. Vysoké nálezy oprav a přidej na ně RLS test, ostatní zapiš do „Otevřené otázky“. Odškrtni „- [ ] F2.2“ přes sed.
```

**F2.3 – Magic link** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 2, krok F2.3: Magic link.
Řiď se CLAUDE.md, docs/PLAN-FAZE-2.md (schválený návrh), docs/sharing.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Stránka /prihlaseni (texty v cs.json, tykání, v tónu voice-and-copy.md): zadání e-mailu, odeslání magic linku, potvrzovací stav, chybový stav. Callback route, serverový a browser Supabase klient v src/lib/supabase podle STACK.md, middleware chránící (app). Registrace zavřená: neznámý e-mail nesmí vytvořit účet (ověř lokálně přes Inbucket/Mailpit). Odhlášení.
CTA „Vytvoř svůj výprodej“ na landingu vede sem, přihlášeného rovnou do dashboardu.
Screenshot 360 a 1040 px.

Obecně:
- Schéma jen migracemi v supabase/migrations, typy jen generované (supabase gen types), nikdy ručně.
- service_role jen v serverovém kódu v api/v1, nikdy v klientu. Žádné tajné hodnoty do repa ani do .env.example.
- Na konci `npx tsc --noEmit` (a testy, pokud se krok týká DB nebo RLS). U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-2/F2.3/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F2.3“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F2.4 – Veřejná stránka ze Supabase** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 2, krok F2.4: Veřejná stránka ze Supabase.
Řiď se CLAUDE.md, docs/PLAN-FAZE-2.md (schválený návrh), docs/sharing.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Napoj /s/[id] a /s/[id]/[n] na Supabase místo mock dat (serverový klient s anon klíčem, RLS dělá zbytek). Cachování a on-demand revalidate podle PLAN-FAZE-2.md (tagy podle ID výprodeje). Mock data nech jen pro dev a testy. Vypršelý výprodej (expires_at v minulosti) zobraz stavem „skončil“ z voice-and-copy.md, ne 404. Neexistující nebo nepublikovaný → 404.
Ověř na seedu: mřížka, rejstřík, detail, košík a všechny okrajové stavy fungují stejně jako ve fázi 1. Screenshot 360 a 1040 px.

Obecně:
- Schéma jen migracemi v supabase/migrations, typy jen generované (supabase gen types), nikdy ručně.
- service_role jen v serverovém kódu v api/v1, nikdy v klientu. Žádné tajné hodnoty do repa ani do .env.example.
- Na konci `npx tsc --noEmit` (a testy, pokud se krok týká DB nebo RLS). U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-2/F2.4/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F2.4“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F2.5 – Dashboard** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 2, krok F2.5: Dashboard.
Řiď se CLAUDE.md, docs/PLAN-FAZE-2.md (schválený návrh), docs/sharing.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Dashboard prodejce v (app) z existujících komponent: seznam mých výprodejů, vytvoření výprodeje (název, město, kontakty WhatsApp / e-mail / telefon, platnost do), úprava, publikovat / skrýt. Položky: přidat, upravit (název, popis, cena, Zdarma, tag sleva bez logiky), pořadí, stav Volné / Rezervováno / Prodáno jedním klepnutím (mobil první). Každá změna stavu, ceny nebo názvu spustí revalidate veřejné stránky.
Validace zod schématy ze src/lib/shared, server actions nebo route handlers podle STACK.md. Texty v cs.json. Okrajové stavy (prázdný výprodej: „Zatím tu nic není. Nahraj první věc.“).
Screenshot 360 a 1040 px.

Obecně:
- Schéma jen migracemi v supabase/migrations, typy jen generované (supabase gen types), nikdy ručně.
- service_role jen v serverovém kódu v api/v1, nikdy v klientu. Žádné tajné hodnoty do repa ani do .env.example.
- Na konci `npx tsc --noEmit` (a testy, pokud se krok týká DB nebo RLS). U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-2/F2.5/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F2.5“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F2.6 – Hromadný upload** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 2, krok F2.6: Hromadný upload.
Řiď se CLAUDE.md, docs/PLAN-FAZE-2.md (schválený návrh), docs/sharing.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Hromadné nahrání fotek k výprodeji: výběr více souborů (na mobilu i z galerie), zmenšení v prohlížeči na max ~1600 px WebP + thumbnail (velikost podle PLAN-FAZE-2.md), nahrání do storage pod userId/saleId/itemId/…, průběh po souborech, chyba jedné fotky neshodí ostatní („Fotka se nenahrála. Zkus ji vybrat znovu.“). Varianta „každá fotka = nová položka“ i „fotky k existující položce“. Pořadí fotek a alt text. Smazání fotky smaže soubor i řádek.
Bez nové knihovny, pokud to jde Canvasem / createImageBitmap; jinak zapiš návrh. Ověř s 20 fotkami z mobilu (HEIC zapiš jako otevřenou otázku, pokud nejde).

Obecně:
- Schéma jen migracemi v supabase/migrations, typy jen generované (supabase gen types), nikdy ručně.
- service_role jen v serverovém kódu v api/v1, nikdy v klientu. Žádné tajné hodnoty do repa ani do .env.example.
- Na konci `npx tsc --noEmit` (a testy, pokud se krok týká DB nebo RLS). U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-2/F2.6/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F2.6“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F2.7 – Kontrola** · `/security-review` a `/code-review` v hlavní session
```text
/security-review
```
```text
/code-review high faze-2
```
Pak vlož:
```text
Oprav nálezy z obou review (zaměř se na upload, storage policies, server actions a validaci vstupů). Sporné zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md. Na konci tsc, testy a odškrtni „- [ ] F2.7“ přes sed.
```

**K6 – Stop, test na reálných věcech (já):** založím reálný výprodej, nahraju fotky z telefonu, otevřu odkaz v FB a IG in-app prohlížeči, vyzkouším „Mám zájem“ na WhatsApp a e-mail.

**F2.8 – Kompozice OG položky** · hlavní session, přepni na Opus (`/model`) před vložením
```text
Krok F2.8: Kompozice OG položky. Udělej sám v hlavní session, bez subagenta. Řiď se CLAUDE.md a pravidly v docs/PLAN-PROMPTY.md.

Podle docs/sharing.md navrhni grafickou kompozici OG položky 1200×630: Tile, PriceTag, CropMarks + název produktu, fotka volitelná (položka bez fotky musí vypadat dobře), logo. Paleta a zaoblený slovník, bez stínů a přechodů. Udělej 3 varianty jako statické náhledy (s fotkou, bez fotky, Zdarma s dlouhým názvem) a ukaž mi je. Pro OG výprodeje zatím placeholder (Tile + název), ilustrace se teprve domyslí.
Nic neimplementuj do endpointu, dokud nevyberu.

Na konci odškrtni „- [ ] F2.8“ v checklistu docs/PLAN-PROMPTY.md přes sed. Žádný push ani deploy. Nečti .env*.
```

**K7 – já:** vyberu variantu OG položky.

**F2.9 – OG endpoint a QR** · subagent `general-purpose`, Sonnet · vkládáš do hlavní session
```text
Spusť subagenta general-purpose (model: sonnet) s přesně tímto zadáním mezi čarami a počkej na jeho shrnutí. Sám nic neimplementuj.
---
Garaway, fáze 2, krok F2.9: OG endpoint a QR.
Řiď se CLAUDE.md, docs/PLAN-FAZE-2.md (schválený návrh), docs/sharing.md a pravidly v docs/PLAN-PROMPTY.md. Stack podle docs/STACK.md. Přečti jen části dokumentů relevantní pro tento krok.

Endpoint api/v1/og podle sharing.md: parametry type=web|sale|item, layout, format (og 1200×630, story 9:16, post 4:5, square 1:1), výstup PNG přes next/og (nebo co určí STACK.md). Fonty Funnel Display / Funnel Sans s latin-ext. Fotky z thumbnailů, chybějící → Tile. QR knihovnou na serveru, bez externí služby (knihovnu zapiš). Cache podle ID + stavu / ceny / názvu, obnovit při revalidaci. Texty z cs.json.
Napoj metadata: /s/[id] → OG výprodeje (placeholder), /s/[id]/[n] → OG položky (schválená kompozice), landing nechej statický placeholder.
Okraje: dlouhý název (zalamování / ořez), zdarma, vše prodáno, vypršelo, prázdný výprodej. Ulož ukázkové PNG do screenshots/faze-2/og/.

Obecně:
- Schéma jen migracemi v supabase/migrations, typy jen generované (supabase gen types), nikdy ručně.
- service_role jen v serverovém kódu v api/v1, nikdy v klientu. Žádné tajné hodnoty do repa ani do .env.example.
- Na konci `npx tsc --noEmit` (a testy, pokud se krok týká DB nebo RLS). U vizuálních kroků screenshot 360 a 1040 px do screenshots/faze-2/F2.9/.
- Splněný krok odškrtni v checklistu docs/PLAN-PROMPTY.md přes sed (řádek „- [ ] F2.9“), nepřepisuj celý soubor.
- Co vyžaduje rozhodnutí (chybí v podkladech, rozpor, nová knihovna, změna architektury), nedělej; zapiš do „Otevřené otázky“ v docs/PLAN-PROMPTY.md.
- Žádný push, deploy ani merge. Nečti .env*.
- Vrať max 10 řádků: hotovo / přeskočeno / selhalo / otevřené otázky.
---
```

**F2.10 – Panel „Sdílet“** · hlavní session, přepni na Opus (`/model`) před vložením
```text
Krok F2.10: Panel „Sdílet“. Udělej sám v hlavní session, bez subagenta. Řiď se CLAUDE.md a pravidly v docs/PLAN-PROMPTY.md.

Panel „Sdílet“ v dashboardu (na výprodeji i na položce) jako ve Stravě podle sharing.md: spodní panel / modál, přejížděcí řada náhledů layoutů (swipe, tečky), živý náhled z reálných dat přes api/v1/og, přepínač formátu Story 9:16 (výchozí) / Příspěvek 4:5 / Čtverec 1:1, volby jen kde dávají smysl (počet položek, QR), žádný editor.
Layouty výprodeje BEZ cen: Koláž, Plakát, Rejstřík, Jen odkaz. Layouty položky: Cenovka, Fotka s rámem, Zdarma / Poslední kus (jen když platí). Vždy logo a QR / garaway.app/s/….
Akce Sdílet (Web Share s obrázkem a odkazem, jen jako vylepšení), Uložit obrázek, Kopírovat odkaz; fallback uložit + kopírovat vždy.
Okraje: prázdný výprodej (jen „Jen odkaz“), méně položek než míst v koláži, vše prodáno, vypršelo. Na veřejné stránce zůstává jen „Kopírovat odkaz“.
Screenshot 360 a 1040 px panelu + export všech layoutů ve 3 formátech do screenshots/faze-2/share/.

Na konci odškrtni „- [ ] F2.10“ v checklistu docs/PLAN-PROMPTY.md přes sed. Žádný push ani deploy. Nečti .env*.
```

**F2.11 – Ověření** · hlavní session
```text
Krok F2.11: Ověření. Udělej sám v hlavní session, bez subagenta. Řiď se CLAUDE.md a pravidly v docs/PLAN-PROMPTY.md.

tsc, lint, build, testy včetně RLS. Grep kontroly z F1.12 + žádný service_role v klientských souborech, žádné tajné hodnoty v repu. Screenshoty 360 a 1040 px do screenshots/faze-2/final/: přihlášení, dashboard, editace položky, upload, panel Sdílet, veřejná stránka ze Supabase. Pak /security-review a /code-review nad celou větví faze-2. Vypiš, co zbývá.

Na konci odškrtni „- [ ] F2.11“ v checklistu docs/PLAN-PROMPTY.md přes sed. Žádný push ani deploy. Nečti .env*.
```

**K8 – Stop, schválení fáze 2 a nasazení (já).**

---

## Checklist spuštění

Stav k 2026-12-13: větev `faze-1` pushnutá na `origin`, HEAD `6d78e9f`. Hotovo F1.1 (`1994dd3`), F1.2 (`89c190f`), F1.3 (`6d78e9f`). Dál F1.4.

### Fáze 1
- [x] F0 příprava
- [x] F1.0 Proficheck → **K1**
- [x] F1.1 kostra → `tsc`, `lint`, `build`
- [x] F1.2 model, mock data, shared → `tsc`, testy
- [x] F1.3 tokeny a fonty → `tsc`, screenshot
- [x] F1.4 komponenty → `tsc`, screenshot
- [x] F1.5 ItemCard + IndexRow → `tsc`, screenshot → **K2**
- [ ] F1.6 loader + hero
- [ ] F1.7 landing → **K3** (texty)
- [ ] F1.8 výprodej
- [ ] F1.9 detail (∥ F1.11 okrajové stavy)
- [ ] F1.10 košík
- [ ] F1.12 ověření a screenshoty
- [ ] F1.13 `/code-review`
- [ ] **K4 – schválení fáze 1, merge do `main`**
### Fáze 2
- [ ] F2.0 `Plan` → **K5**
- [ ] F2.1 migrace + RLS + typy → testy
- [ ] F2.2 `/security-review`
- [ ] F2.3 magic link
- [ ] F2.4 veřejná stránka ze Supabase
- [ ] F2.5 dashboard
- [ ] F2.6 upload
- [ ] F2.7 `/security-review` + `/code-review` → **K6** (reálné věci)
- [ ] F2.8 OG kompozice → **K7**
- [ ] F2.9 OG endpoint + QR
- [ ] F2.10 panel Sdílet
- [ ] F2.11 ověření, `/security-review`, `/code-review`
- [ ] **K8 – schválení fáze 2 a nasazení**

## Úkoly pro tebe (agent je nedělá)
- [x] Cesta k repu Proficheck a k repu Garaway do tabulky „Kontext“
- [ ] K1–K8 schválení
- [ ] Supabase projekt (ostrý): vytvořit, vypnout veřejnou registraci, přidat svůj e-mail jako uživatele, nastavit URL pro magic link (lokál + preview + garaway.app)
- [ ] Env proměnné na hostingu (anon klíč, URL; service_role jen serverově), oddělené lokál / ostré
- [ ] Resend: doména, SPF/DKIM/DMARC (pro e-maily z magic linku, pokud nepůjdou přes Supabase SMTP)
- [ ] Doména garaway.app na hostingu, `www.` varianta
- [ ] Test na telefonu v FB a IG in-app prohlížeči (K6)
- [ ] Rozhodnutí z „Otevřené otázky“

## Otevřené otázky (agenti sem zapisují)
- Galerie na kartě podle Domeq/Rooom (reference není v projektu)
- Doba uchování fotek po expiraci výprodeje
- Ilustrace pro OG výprodeje; OG webu podle hero
- Favicon „g“ s obloukem (návrh v F1.4)
- F1.4: favicon navržen (src/app/icon.svg, g + oblouk na betonu, zaoblený čtverec), ke schválení. Barvy tagů (Volné jade, Rezervováno karta s hairline, Prodáno ink, Sleva červená) a tvar cenovky (zaoblený levý roh, očko vlevo) jsou můj návrh, design-system.md je nespecifikuje. Přidány tokeny --radius-tag, --radius-pill, --text-*, --hairline-w.
- Text 404 stránky
- F1.5: swipe řeší nativní scroll-snap (bez knihovny); šipky jen při `hover: hover` + `pointer: fine`; do 6 fotek tečky, víc počítadlo „3/12“ (můj návrh). Karta bez fotky = placeholder s dlaždicí + „Bez fotky“. Texty `item.vybrat/odebrat/cislo/bezFotky`, `galerie.*` jsou návrh, „košík“ ve voice-and-copy chybí (zatím „výběr“). Prodané: fotka, název a cena ztlumené (opacity 0,5), zaškrtnutí zakázané. Přidán `.claude/launch.json` (dev server pro preview), případně neverzovat.
- F1.2: hodnoty `Sale.stav` zvoleny `koncept` / `publikovany` (CLAUDE.md je neuvádí), potvrdit
- F1.2: `owner_id` je na Sale a Item, ne na ItemPhoto (CLAUDE.md „všude, kde ho schéma bude mít“), potvrdit
- F1.2: návrh textů zprávy „Mám zájem“ (`zprava.*` v cs.json, tykání, bez vykřičníků), ke schválení s K3
- F1.2: devítimístné telefonní číslo se bere jako české (předvolba 420); `nanoid` zatím nepřidán, ID výprodeje se generuje ve F2
- F1.2: nedělitelná mezera v „350 Kč“ a jako oddělovač tisíců (typografická volba)
- ~~F1.3: fonty chybí~~ vyřešeno: autor dodal statické TTF z Funnel (OFL), převedeny do woff2 (latin + latin-ext, pyftsubset) do `public/fonts/`, licence OFL přiložena. Pět řezů se načítá na `/dev/ui`. Ponechán @font-face způsob (ne `next/font/local`), změna jen při rozhodnutí.

## Jak ušetřit tokeny (shrnutí)
1. `Explore` jen jednou na Proficheck, výsledek v `STACK.md`; další kroky čtou jen ten soubor.
2. `Plan` jen jednou na fázi 2, výsledek v `PLAN-FAZE-2.md`.
3. Subagent čte jen sekce dokumentů relevantní pro krok, ne celé repo.
4. `tsc` po kroku (levný), `lint`/`build` jednou na konci skupiny.
5. `sed` na odškrtávání, žádné přepisy celého plánu.
6. Krátký prompt + čerstvý kontext; agent vrací max 10 řádků.
7. Haiku na mechanické (F1.2, F1.11), Sonnet na implementaci, Opus jen na loader/hero, OG kompozici a panel Sdílet; ověření dělá hlavní session.
