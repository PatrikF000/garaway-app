# Garaway – sdílení (rozhodnuto 13. 12. 2026)

Sdílení funguje jako ve Stravě: uživatel otevře „Sdílet“, **vybere z několika layoutů** a sdílí hotový obrázek + odkaz. (Fáze 2, ve fázi 1 jen „Kopírovat odkaz“ a statický placeholder OG.)

## Co lze sdílet
1. **Celá garáž (výprodej)** → odkaz `/s/[id]`
2. **Jednotlivá položka** → odkaz `/s/[id]/[n]`

Vstup: tlačítko „Sdílet“ v dashboardu prodejce (na výprodeji i na položce). **Na veřejné stránce jen „Kopírovat odkaz“** (bez layoutů; MVP je pro osobní použití).

## Průběh (jako Strava)
- Spodní panel / modál „Sdílet“ s **přejížděcí řadou náhledů layoutů** (swipe, tečky), živý náhled z reálných dat.
- Přepínač formátu: **Story 9:16** (výchozí), **Příspěvek 4:5**, **Čtverec 1:1**.
- Volby layoutu jen tam, kde dávají smysl (např. kolik položek, zda QR). Žádný editor.
- Akce: **Sdílet** (Web Share s obrázkem a odkazem), **Uložit obrázek**, **Kopírovat odkaz**. Web Share jen jako vylepšení, vždy fallback uložit + kopírovat (in-app prohlížeče FB/IG).

## Layouty (sada potvrzená, zatím ji nechat takhle)
Jen paleta a zaoblený slovník (Tile, CropMarks, PriceTag, hairline linky), bez stínů a přechodů, vždy logo a QR/odkaz `garaway.app/s/…`.

**Výprodej – bez cen na obrázku** (cena se ukáže až na stránce, ať to láká ke kliknutí):
- **Koláž**: mřížka 3×3 (nebo 2×3) fotek, název, město, „X věcí“, QR.
- **Plakát**: jedna velká fotka s CropMarks, jedna Tile, název, město, platnost do, QR.
- **Rejstřík**: 6–8 položek jako IndexRow (číslo, název, **bez ceny**), hairline linky, QR. Funguje bez fotek.
- **Jen odkaz**: klidná plocha (beton / signal-red), velké „g“ s obloukem, název, QR.

**Položka** (cena se ukazuje):
- **Cenovka**: velká fotka, PriceTag s cenou, název, č. položky, QR.
- **Fotka s rámem**: fotka v CropMarks, číslo, název, cena v ink, stav.
- **Zdarma / Poslední kus**: jen když je položka zdarma nebo je poslední volná.

## OG obrázky (náhled odkazu)
Tři druhy, každý má jiný zdroj:
1. **OG webu (landing)**: vychází z hero sekce. **Udělat až po dokončení hero**, zatím placeholder (logo + „g“ s obloukem na betonu).
2. **OG položky**: generovaný obrázek = **kombinace grafických prvků (Tile, PriceTag, CropMarks) + název produktu**. Fotka položky může být součástí, ale nesmí být podmínkou (položka bez fotky musí vypadat dobře).
3. **OG výprodeje (garáže)**: **ilustrace** (jednotná pro všechny garáže) + **název garáže**. **Ilustraci teprve domyslíme.** Do té doby placeholder (Tile + název).

Sdílecí layouty (výše) a OG náhledy sdílejí šablony a endpoint, ať se nedělá dvakrát.

## Technicky
- Obrázky generovat **na serveru** v `api/v1/og/…` (např. `next/og`), parametry `type=web|sale|item`, `layout`, `format`. Výstup PNG, cache podle ID + stavu (obnovit po změně stavu / ceny / názvu).
- Fotky v obrázku z thumbnailů, ne z originálů. Chybějící foto → Tile jako placeholder.
- QR generovat knihovnou na serveru, bez externí služby.
- Fonty Funnel Display / Funnel Sans načíst do generátoru (latin-ext, kvůli diakritice).
- Texty v `cs.json`, žádné natvrdo psané.
- Stavy a okraje: prázdný výprodej (jen layout „Jen odkaz“), méně položek než míst v koláži, vše prodáno, vypršelo, velmi dlouhý název (zalamování / ořez), položka zdarma.

## Fáze
- **Fáze 1**: jen „Kopírovat odkaz“ a statický placeholder OG.
- **Fáze 2**: OG položky a výprodeje, sdílecí panel s layouty, QR.
- **Až po hero**: OG webu.
- **Až po domyšlení ilustrace**: OG výprodeje v cílové podobě.

## Otevřené
1. Ilustrace pro OG výprodeje (nápad k domyšlení).
2. Finální podoba OG webu podle hero.
3. Grafická kompozice OG položky (rozložení prvků a názvu), navrhnout při implementaci fáze 2 a ukázat.
