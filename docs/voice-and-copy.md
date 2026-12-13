# Garaway – tón hlasu a texty (rozhodnuto 13. 12. 2026)

Zdroj: tabulka „Garaway tone of voice a copy“ (https://claude.ai/artifact/CMeCigMW4aXNRfeYiwcV32). Platí tento soubor. Všechny položky ve slovníku jsou potvrzené (13. 12. 2026).

Navazuje na `design-system.md`: tón je „současný, minimalistický, hravý, ne retro, ne bazar“, hravost nesou copy, cenovka, tagy a geometrie, ne barvy.

## Slovník

| Pojem | Doporučení | Stav | Poznámka |
|---|---|---|---|
| Garáž | Prostor prodejce (jeho profil) | Rozhodnuto | Jedno slovo pro jednu věc |
| Výprodej | Jedna konkrétní akce s vlastním odkazem | Rozhodnuto | Místo anglického „sale“ (česky evokuje slevy); neříkat „prodejní stránka“ |
| Claim | Dej věcem druhý život | Rozhodnuto | V research je ještě „second wind / second act“, to je jen nápad |
| CTA | Vytvoř svůj výprodej | Rozhodnuto | Dřív „Začni svůj garage sale“; „Otevři svou garáž“ zamítnuto (dvojsmyslné, lze číst jako garáž u auta) |
| Tlačítko kupujícího | Mám zájem | Rozhodnuto | Brief |
| Stavy položky | Volné / Rezervováno / Prodáno | Rozhodnuto | Stejně ve všech textech i tagu |
| Oslovení | Tykání v celé appce i vůči kupujícím | Rozhodnuto | Claim a CTA už tykají |
| Cena | 350 Kč; zdarma jako „Zdarma“, ne „0 Kč“ | Rozhodnuto | Měna CZK |

Důvod změny „garage sale“ → „výprodej“: v češtině není „garage sale“ zavedený pojem, „sale“ evokuje slevy v obchodě a anglický název se špatně skloňuje. Angličtina zůstává jen v názvu značky Garaway. V kódu a URL zůstává `Sale` a `/s/…`, měnit se jen texty v UI.

## Osy tónu

| Osa | Je | Není |
|---|---|---|
| Stručný | Věcný, jedna hravá věta na obrazovku | Vtipkování za každou cenu |
| Kamarád | Kamarád, který pomáhá s úklidem | Bazar ani korporát („Vážený zákazníku“, „super cenovky!!!“) |
| Konkrétní | „Nahraj fotky, my z nich uděláme jednu stránku“ | „Jednoduše a rychle“ |
| Hravost na správném místě | V pojmenování a drobných textech | V chybách, penězích a právních věcech (tam jasně a klidně) |

## Ano a ne (texty pro stavy appky)

| Situace | Ano | Ne |
|---|---|---|
| Prázdný výprodej | Zatím tu nic není. Nahraj první věc. | Žádné položky nebyly nalezeny. |
| Vše prodáno | Vyprodáno. Garáž je prázdná. | Bohužel již není nic k dispozici. |
| Výprodej vypršel | Tenhle výprodej skončil. Zeptej se prodejce, jestli něco zbylo. | Platnost vypršela. |
| Chyba fotky | Fotka se nenahrála. Zkus ji vybrat znovu. | Došlo k chybě (500). |
| Tlačítko | Mám zájem | Odeslat poptávku |
| Tlačítko (CTA) | Vytvoř svůj výprodej | Zaregistrovat se |

Alternativa pro prázdný stav, pokud bude chtít víc osobnosti: „Garáž je zatím prázdná. Nahraj první věc.“ (slovo „nestojí“ zamítnuto, čte se i jako cena).

## Landing page (hotové texty)
- Headline: **Dej věcem druhý život**
- Podtitul: **Nahraj věci, sdílej jeden odkaz, prodej.**
- CTA: **Vytvoř svůj výprodej** ↗
- Ostatní texty landingu (kroky „Jak to funguje“, blok „čím jsme jiní“, patička) zatím nejsou napsané; navrhne je Claude Code v tónu tohoto dokumentu a autor je schválí.

## Pravidla textů

- **Nadpisy:** krátké a psané normálně, verzálky dělá font (Funnel Display).
- **Ceny:** vždy „350 Kč“, zdarma jako „Zdarma“.
- **Interpunkce a emoji:** bez vykřičníků mimo opravdu radostné momenty, bez emoji v UI; hravost nese geometrie a cenovka.
- **Předvyplněné zprávy** (WhatsApp, e-mail): píše je kupující, proto neutrální a slušné, bez značkového vtipkování.
- **Překlady:** všechno přes překladový soubor (klíče), struktura připravená na `en`.
