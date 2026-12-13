# Stack Garaway

Zdroj: repo Proficheck (`/Users/patrik/DevProjects_local/Artstay/proficheck-web`), stav k 13. 12. 2026. Rozhoduje Proficheck, kromě bodů v sekci „Nepřebíráme“. Verze zamykej přesně jako v Proficheck, dokud autor nerozhodne jinak.

## Přebíráme 1:1

| Oblast | Hodnota |
|---|---|
| Framework | Next.js **15.4.11**, App Router, `reactStrictMode: true` |
| React | **19.1.9** (`react`, `react-dom`, `@types/react` 19.1.9, `@types/react-dom` 19.1.7) |
| Jazyk | TypeScript **5.8.3**, `strict: true` |
| Správce balíčků | **pnpm 10.28.0** (`packageManager` v `package.json`), `onlyBuiltDependencies`: esbuild, sharp, unrs-resolver |
| Node | `>=20.9.0` |
| Styling | **Tailwind CSS 4.3.x** přes `@tailwindcss/postcss` (žádný `tailwind.config`), `tw-animate-css`, `@tailwindcss/typography` |
| Utility tříd | `clsx`, `tailwind-merge`, `class-variance-authority` |
| UI primitiva | Radix (dialog, popover, select, checkbox, radio-group, label, slot), shadcn/ui (`components.json`, styl `new-york`, ikony `lucide-react`) |
| E-maily | **Resend** (`resend`) + `react-email`; šablony v `src/emails` |
| Obrázky | `sharp` 0.34.2, `next/image` |
| Toasty | `sonner` |
| Cookie souhlas | `vanilla-cookieconsent` 3 (viz níže) |
| Lint | ESLint 9 flat config: `next/core-web-vitals` + `next/typescript`, `no-explicit-any` a `no-unused-vars` (prefix `_`) jako **warn** |
| Formát | Prettier 3: `singleQuote`, bez středníků, `trailingComma: all`, `printWidth: 100` |
| tsconfig | `target/lib ES2022`, `moduleResolution: bundler`, `isolatedModules`, alias `@/*` → `./src/*` |
| Hosting | Vercel (`vercel.sh`: produkce migruje a buildí, preview jen buildí) |
| Lokální DB | Supabase CLI (`supabase start/stop/status`, `supabase/config.toml`) |

### Skripty (stejná jména)
`dev`, `devsafe`, `build`, `start`, `lint` (`eslint src`), `typecheck` (`tsc --noEmit`), `db:start`, `db:stop`, `db:status`. Navíc `format`, `format:check`, `test` (viz „Rozhodnuto“). Skripty s `payload` ani `migrate:*` Payloadu neberu, migrace řeší Supabase CLI (viz níže).

### Konvence z Proficheck
- Zdroje v `src/`, aliasy `@/…`. Složky: `components`, `lib`, `utilities`, `css`, `emails`, `hooks`, `providers`.
- Komponenty PascalCase (`CookieConsentBanner.tsx`), utility camelCase (`getURL.ts`).
- `.env` mimo git, `.env.example` v gitu s názvy proměnných bez hodnot.
- Proficheck nemá testy ani CI (`.github` ani test skript). Garaway přidává Vitest, CI zatím ne.

## Nepřebíráme (rozhodl `CLAUDE.md` Garaway)

| Proficheck | Garaway | Proč |
|---|---|---|
| Payload CMS 3.90.2 (`@payloadcms/*`, `payload`, `withPayload`, `src/payload.config.ts`, `src/collections`, `src/blocks`, `src/migrations`) | **Žádné CMS** | Data prodejců jsou v Supabase, landing a právní texty v `cs.json`. |
| DB přes `@payloadcms/db-postgres`, `DATABASE_URI` | **Supabase** Postgres + Auth + Storage, RLS od prvního dne | Víceuživatelský model, vlastní auth (magic link, registrace zavřená). |
| Migrace přes Payload | **Supabase CLI** (`supabase/migrations`) | Žádné klikání v dashboardu. |
| Typy `payload-types.ts` | **`supabase gen types`** do jednoho souboru | |
| Média na S3 (`@payloadcms/storage-s3`) | **Supabase Storage**, cesta `userId/saleId/itemId/…` | |
| Formik + yup | **`useActionState` + zod** (`src/lib/shared`) | `CLAUDE.md` předepisuje zod schémata, žádná formulářová knihovna navíc. |
| Multijazyk `[lang]` + `src/lib/multilanguage` | Jen `src/lib/i18n/cs.json`, struktura připravená na `en` | Angličtinu teď nepsat. |
| reCAPTCHA, GTM, GA4 | Bez analytiky a trackingu | MVP pro osobní použití. |
| GSAP, framer-motion, Embla | **Nepřidávat předem**. Loader a hero podle `assets/loader-reference.html`, galerie karty zvlášť | „Nepřidávej knihovny navíc, pokud to není nutné.“ Přidat až s konkrétním důvodem. |
| `transliteration`, `js-cookie`, `graphql`, `@next/third-parties` | Ne | Nepotřebné. |

## Nově pro Garaway

| Oblast | Volba |
|---|---|
| Supabase klienti | `@supabase/supabase-js` + `@supabase/ssr`, soubory v `src/lib/supabase/` (server, browser). `service_role` jen na serveru. |
| Validace | `zod` |
| Testy | `vitest` (dev) |
| ID výprodeje | `nanoid` (neuhodnutelný slug) |
| Fonty | Lokálně (latin + latin-ext): Funnel Display 700/800, Funnel Sans 400/600/700. Proficheck má `src/utilities/localFont.ts`, podle něj. |
| OG obrázky | `next/og` (`ImageResponse`) v `api/v1/og` (fáze 2) |
| Zmenšení fotek v prohlížeči | Canvas API (max ~1600 px, WebP), bez knihovny |

Verze `@supabase/*`, `zod`, `nanoid` se doplní při instalaci (aktuální stabilní, zapsat sem).

## Cookies a úložiště
Proficheck řeší souhlas přes `vanilla-cookieconsent` (volba v `localStorage` jako `cc_cookie`, 182 dní, Google Consent Mode v2, banner `src/components/utils/CookieConsentBanner.tsx`, texty `src/lib/cookies/consentConfig.ts`).

Garaway: nic nesleduje, takže banner není potřeba. Technický příznak „loader už byl zobrazen“ v `localStorage` v `try/catch` je technický a souhlas nevyžaduje (podle `CLAUDE.md`). Pokud se někdy přidá analytika, převezme se řešení z Proficheck.

## Env proměnné (návrh, bez hodnot)
Z Proficheck zůstává: `NEXT_PUBLIC_SERVER_URL`, `NEXT_PUBLIC_ENV`, `RESEND_API_KEY`, `RESEND_EMAIL`, `RESEND_FROM_NAME`, `REPLY_TO_EMAIL`.
Nově: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (jen server).
Odpadá: `DATABASE_URI`, `PAYLOAD_SECRET`, `SECRET_PREVIEW`, `DEFAULT_ADMIN_*`, `CMS_API_TOKEN`, reCAPTCHA, GTM, S3.
Lokální a ostré prostředí oddělené (`.env.local` vs. proměnné na Vercelu).

## Připravenost na monorepo
Teď platí jedno repo, jedna appka, bez Turborepa a workspaces (`CLAUDE.md`). Převod přijde až s mobilní appkou (Expo): `git mv` appky do `apps/web`, `src/lib/shared` do `packages/shared` (vlastní `package.json`), `pnpm-workspace.yaml`, importy na `@garaway/shared`, na Vercelu root directory `apps/web`. Aby to zůstalo na hodinu práce, platí:

1. `src/lib/shared/` je čisté: žádné importy z Next.js, Reactu, `window` ani `process.env`. Jen typy a funkce.
2. Konfigurace do shared vstupuje jako parametr, ne přes env.
3. Ze shared se importuje jedním aliasem (`@/lib/shared/...`), nikdy relativní cestou ven ze složky. Přepis je pak jedna změna v `tsconfig`.
4. Typy ze Supabase jsou v jednom generovaném souboru, který se přesune se shared.
5. Next.js specifika (`next/og`, `next/image`, server actions, `src/lib/supabase`) zůstávají mimo shared.
6. Sdílí se jen logika (typy, zod schémata, formátování CZK, sestavení zprávy do WhatsAppu a e-mailu). UI komponenty ne, React Native nezná Tailwind ani DOM.

## Rozhodnuto (K1, 13. 12. 2026)
1. **Skript `format`** se přidává: `"format": "prettier --write ."` a `"format:check": "prettier --check ."`.
2. **Testy:** Vitest (dev závislost) pro `src/lib/shared` (`formatCzk`, `buildInterestMessage`, zod schémata), skript `"test": "vitest run"`. **CI zatím ne**, vrátit se k tomu s GitHubem.
3. **Formuláře:** `useActionState` (React 19) + `zod` schémata ze `src/lib/shared`. Formik ani yup se nepřebírají.
