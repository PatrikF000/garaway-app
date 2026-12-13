# Garaway: plán backendu, fáze 2

## 0. Výchozí stav a předpoklady
Při psaní plánu existovaly jen `CLAUDE.md`, `assets/` a `docs/{claude-code-brief,design-system,sharing,voice-and-copy}.md`. **Neexistují `src/` ani `docs/STACK.md`**, takže typy ve `src/lib/shared` a stránky z fáze 1 plán neviděl.
- **A1 (ověřeno proti Proficheck):** Next.js 15.4 (App Router), React 19.1, TypeScript 5.8, pnpm 10, Node ≥ 20.9, Tailwind 4, ESLint 9 + Prettier (bez středníků, single quotes, `printWidth` 100), Resend. Proficheck používá Payload nad Postgresem, Garaway Payload **nemá**: Supabase Auth, RLS a migrace přes Supabase CLI. Z Proficheck se přebírá jen tooling a styl kódu. Jedna Next.js appka, bez monorepa (CLAUDE.md).
- **A2:** sloupce v SQL snake_case, v TS camelCase přes mapper v `shared`. Pokud mock typy z fáze 1 pojmenování mění, srovnat před první migrací.
- **A3:** knihovny jen `@supabase/ssr`, `zod`, `next/og`, QR knihovna (viz O9).

## 1. Schéma (`supabase/migrations`)
Enumy: `sale_status ('draft','published')`, `item_status ('available','reserved','sold')`. „Vypršelo“ **není enum**, odvozuje se z `expires_at < now()` (žádný cron, žádný nesoulad).

**profiles**: `id uuid pk references auth.users on delete cascade`, `display_name`, `contact_phone`, `contact_whatsapp`, `contact_email` (nullable), `created_at`, `updated_at`.

**sales**
- `id text pk default gen_sale_id()`: 12 znaků z 32znakové abecedy bez nejednoznačných znaků (~60 bitů), generuje DB přes `gen_random_bytes` (pgcrypto), `check (id ~ '^[a-z0-9]{10,24}$')`
- `owner_id uuid not null references profiles(id)`, `title not null`, `city`
- `contact_phone/whatsapp/email`: volitelné přebití profilu po sloupcích (`coalesce(sales.x, profiles.x)`); před publikací musí být efektivně aspoň jeden kanál (O5)
- `status sale_status default 'draft'`, `published_at`, `expires_at` (nullable; trigger při přechodu `draft → published` nastaví `published_at = now()`, `expires_at = now() + 30 dní`, pokud není zadáno; `check (status='draft' or expires_at is not null)`; O3)
- `item_counter int not null default 0`, `created_at`, `updated_at`, `unique (id, owner_id)`

**items**
- `id uuid pk`, `sale_id text`, `owner_id uuid`, složený FK `(sale_id, owner_id) → sales(id, owner_id) on delete cascade` (nelze podvrhnout cizí owner)
- `number int not null`, `unique (sale_id, number)`, `title not null`, `description`
- `price_czk int` (celé Kč), `is_free bool default false`, `check ((is_free and price_czk is null) or (not is_free and price_czk >= 0))`
- `status item_status default 'available'`, `created_at`, `updated_at`, `unique (id, owner_id)`

**item_photos**: `id uuid pk`, `item_id`, `owner_id` (složený FK na items, cascade), `sale_id` (denormalizace), `position int` s `unique (item_id, position) deferrable initially deferred`, `alt`, `path` (1600 px WebP), `thumb_path`, `width`, `height`.

**Číslování:** trigger `before insert on items` udělá `update sales set item_counter = item_counter+1 ... returning` a zapíše do `number`. Atomické (řádkový zámek), čísla se po smazání **nepřidělují znovu**, takže `/s/[id]/[n]` zůstává stabilní (O4). `set_updated_at` trigger na všech tabulkách.

**Indexy:** `sales(owner_id, created_at desc)`, částečný `sales(expires_at) where status='published'`, `items(sale_id, status)`, `items(owner_id)`, `item_photos(sale_id)`; unikátní indexy výše pokrývají `items(sale_id, number)` a `item_photos(item_id, position)`.

## 2. RLS
Zapnuté na všech 4 tabulkách ve stejné migraci jako vznik tabulek; `revoke all` pro `anon` a `public`.
- **Vlastník** (`authenticated`): select/insert/update/delete jen kde `owner_id = (select auth.uid())`, stejně `with check`. U `profiles` `id = auth.uid()`.
- **Anonym nemá na tabulkách žádnou policy.** Policy „published“ by neomezila dotaz na jedno ID a PostgREST by dovolil výpis všech výprodejů. Anonym čte jen přes funkci:
  - `get_public_sale(p_id text) returns jsonb`, `security definer`, `set search_path = ''`, `stable`, `grant execute to anon, authenticated`
  - vrací jen `status='published'`, jinak `null` (stejně pro koncept i neexistující ID)
  - obsah: výprodej (název, město, `expires_at`, `expired`), položky podle čísla, fotky podle pozice, jméno prodejce, efektivní kontakty. Je-li `expired`, vrací jen hlavičku (název, město, `expired=true`) bez položek, fotek a kontaktů. **Nevrací** `owner_id` ani e-mail z `auth.users`
  - vypršelý výprodej vrací s `expired=true`; po vypršení bez položek (O3)

**Testy** (`supabase/tests/*.test.sql`, pgTAP, `supabase test db`, role přes `set local role` + `request.jwt.claims`):
1. anon `select` z `sales/items/item_photos/profiles` selže (42501)
2. anon `get_public_sale`: data u publikovaného, `null` u konceptu i neznámého ID
3. anon nezapisuje nikam
4. uživatel A vidí jen svoje, update/delete cizího = 0 řádků
5. A nevloží položku s `owner_id` B ani do výprodeje B
6. číslování 1, 2, 3, po smazání 2 další je 4; paralelní vložení bez duplicit
7. `check` na `is_free`/cenu; publikace nastaví `expires_at` na +30 dní; publikace bez efektivního kontaktu selže; kontakt výprodeje přebíjí profil po sloupcích
   - vypršelý výprodej vrací jen hlavičku (bez položek)
8. storage policies: A nahraje do `A/…`, ne do `B/…`
9. všechny `security definer` funkce mají `search_path`

## 3. Storage
- Bucket `sale-photos`, `public = true`, limit ~2 MB, `allowed_mime_types = ['image/webp']`, vytvořen v migraci.
- Cesta `{userId}/{saleId}/{itemId}/{photoId}.webp` a `{photoId}_thumb.webp` (~480 px). Oba soubory dělá prohlížeč před uploadem; DB drží `path` i `thumb_path`.
- Policies na `storage.objects`: insert/update/delete pro `authenticated` jen když `(storage.foldername(name))[1] = auth.uid()::text` **a** `exists (select 1 from sales where id = (storage.foldername(name))[2] and owner_id = auth.uid())`; select pro `authenticated` jen vlastní složka. **Žádný select pro anon** (veřejný bucket servíruje po URL, listing nedovolí).
- **Veřejné vs. podepsané URL:** doporučen veřejný bucket + neuhodnutelné UUID cesty (CDN cache, rychlost v in-app prohlížeči, OG generátor čte thumbnaily bez klíče). Nevýhoda: fotky konceptu dostupné tomu, kdo zná URL. Podepsané URL rozbijí cache a sdílení obrázků (O2).
- Mazání objektů přes Storage API v server action, ne SQL `delete` ze `storage.objects` (soubory by zůstaly).

## 4. Auth
- `config.toml`: `[auth] enable_signup = false`, `site_url`, `additional_redirect_urls` (lokální i ostrá `/auth/callback`). Magic link přes `signInWithOtp({ email, options: { shouldCreateUser: false } })`; odpověď UI stejná pro známý i neznámý e-mail.
- Ruční přidání uživatele: lokálně Studio/seed, ostře dashboard nebo skript s `auth.admin.createUser` a `service_role` z lokálního stroje, ne z appky. Otevření = `enable_signup = true` (+ Turnstile a limity, mimo fázi 2).
- Trigger `on_auth_user_created after insert on auth.users` (`security definer`, `search_path=''`) vloží řádek do `profiles` (`display_name` z e-mailu).
- Ostré e-maily přes vlastní SMTP (Resend), SPF/DKIM na garaway.app.
- `src/lib/supabase/{server,browser}.ts` přes `@supabase/ssr`; `/auth/callback` mimo skupiny `(app)` a `(marketing)`.
- `middleware.ts` obnoví session a přesměruje nepřihlášené z `(app)` na přihlášení. **Matcher vynechá `/s/*`, `/api/v1/og` a statiku** (veřejné stránky zůstanou cachovatelné). Autorizaci drží RLS; každá server action volá `getUser()`, ne `getSession()`.
- Magic link otevřený v in-app prohlížeči e-mailové appky se může přihlásit v jiném cookie profilu (O10).

## 5. Veřejná stránka: cache a revalidace
- `/s/[id]` a `/s/[id]/[n]` jsou server komponenty; data přes `get_public_sale` s anon klíčem, cachovaná s tagem `sale:{id}` (`unstable_cache`/fetch tags nebo `use cache` + `cacheTag` dle verze, A1). `generateMetadata` používá stejnou cachovanou funkci, `robots: noindex`.
- Mutace (stav, cena, název, publikace, přidání/smazání položky či fotky) jdou přes **server actions s uživatelskou session** (RLS platí) a po úspěchu volají `revalidateTag('sale:{id}')` (případně `revalidatePath` pro `/s/{id}` a `/s/{id}/{n}`). Fotky jdou z prohlížeče přímo do Storage, po zápisu `item_photos` stejná invalidace.
- Pojistka `revalidate` ~300 s: „vypršelo“ vzniká časem, ne změnou v DB; změny mimo appku (SQL, Studio) se projeví nejpozději po ní (O8). Odpočet v hlavičce počítá klient z `expires_at`.

## 6. `api/v1`
**Patří tam:**
- `GET /api/v1/og`: `type=web|sale|item`, `id`, `n`, `layout`, `format=story|post|square`. Jedna šablona pro OG i sdílecí layouty (`docs/sharing.md`), `next/og`, fonty Funnel latin-ext, QR generovaný na serveru, fotky z `thumb_path`, bez fotky Tile.
  - data přes `get_public_sale` (anon, bez `service_role`); layouty výprodeje **bez cen**
  - `Cache-Control: public, s-maxage=…, stale-while-revalidate`; do URL `v={hash updated_at}`, takže změna ceny/názvu/stavu mění URL a nepotřebuje purge
  - náhled sdílení konceptu: samostatná autentizovaná varianta (cookie session, RLS)
- Později: e-maily (Resend) a úklid po expiraci, chráněné secretem.

**Nepatří tam:** CRUD výprodejů a položek (server actions + RLS), čtení veřejné stránky (RSC), upload fotek (přímo do Storage), revalidace (volá se ze server actions, ne veřejný endpoint), přihlášení.

**Mazání po expiraci (jen popis, neimplementovat):** „vypršelo“ se zobrazuje hned z `expires_at`, tvrdé smazání je odložené o lhůtu (hodnota `N` se určí při otevření pro další lidi; O3). Plánovač (Supabase Cron / Vercel cron) volá `POST /api/v1/cron/expire` s `CRON_SECRET`. Endpoint se `service_role` vybere výprodeje s `expires_at < now() - interval 'N days'`, smaže objekty ze Storage přes API (prefix `userId/saleId/`), pak řádek `sales` (kaskáda smaže položky a fotky), vyvolá revalidaci a zapíše log. Pro jednoho uživatele zatím netřeba; patří k otevření pro další lidi.

## 7. Pořadí migrací a seed
1. `0001_extensions_enums_helpers`: pgcrypto, enumy, `set_updated_at()`, `gen_sale_id()`
2. `0002_profiles` + trigger na `auth.users`
3. `0003_sales`
4. `0004_items` + číslovací trigger
5. `0005_item_photos`
6. `0006_indexes`
7. `0007_rls`: enable RLS, policies vlastníka, `revoke` pro anon
8. `0008_public_functions`: `get_public_sale`
9. `0009_storage`: bucket a policies

Po každé: `supabase db reset`, `supabase test db`, `supabase gen types` do jednoho souboru.

**Seed (`supabase/seed.sql`, jen lokálně):**
- jeden uživatel v `auth.users` s pevným UUID (`dev@garaway.local`, magic link v Inbucketu), profil vznikne triggerem
- výprodeje s pevnými slugy (`devvyprodej12`, `devvyprodej30`) s ~12 a ~30 položkami podle „Mock data“: Zdarma, Rezervováno, Prodáno, 12+ fotek, bez fotky; navíc koncept a vypršelý výprodej pro okrajové stavy
- jednorázový skript převede mock data fáze 1 na SQL (seed odpovídá stránkám fáze 1), výsledek se commituje
- fotky: jeden placeholder nahraný do lokálního bucketu (skript přes admin API), `path`/`thumb_path` míří na něj
- žádná citlivá data ani reálné e-maily, nikdy na ostrém prostředí

## 8. Rozhodnuto a otevřené
**Rozhodnuto (13. 12. 2026):**
- **O2** Veřejný bucket `sale-photos` s UUID cestami (sekce 3). V DB jen relativní `path`/`thumb_path`, plnou URL skládá jedna funkce v `shared`, takže případný přechod na Cloudflare R2 mění jen ji.
- **O3** `expires_at` = publikace + 30 dní, nastaví se při publikaci. Po vypršení `get_public_sale` vrací jen hlavičku (`expired=true`, bez položek). Tvrdé smazání po lhůtě, kterou určí úklid (sekce 6), mimo fázi 2.
- **O4** Čísla položek se po smazání nepřidělují znovu, mezery jsou v pořádku.
- **O5** Kontakty výprodeje přebíjejí profil. Před publikací musí být efektivně aspoň jeden kanál (kontrola v server action i `check`/trigger při přechodu na `published`).
- **O6** Cena v celých Kč (`int`).
- **O7** Limity počtu fotek a položek odloženy na otevření pro další lidi. Teď jen limit bucketu (~2 MB, WebP).
- **O8** Stačí pojistka `revalidate` 300 s, bez DB webhooku.
- **O9** Malá QR knihovna na serveru. Náhled nepublikovaného výprodeje jen přihlášený (cookie session, RLS).
- **O10** Magic link s poznámkou v dokumentaci, přihlášení kódem až při potížích.

**Zbývá otevřené:**
- **O1** Stack ověřen proti Proficheck (A1). Zbývá sladit typy z fáze 1 se schématem před migrací `0001`, až bude `src/` existovat.
