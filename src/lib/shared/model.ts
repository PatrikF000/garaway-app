import { z } from 'zod'

// Model podle CLAUDE.md „Data a obsah“. Názvy polí odpovídají budoucím sloupcům v Supabase.
// Ceny jsou celá čísla v CZK. Žádné importy z Next.js ani Reactu.

export const ITEM_STAVY = ['volne', 'rezervovano', 'prodano'] as const
export const SALE_STAVY = ['koncept', 'publikovany'] as const
export const KANALY = ['whatsapp', 'email', 'telefon'] as const

export const itemStavSchema = z.enum(ITEM_STAVY)
export const saleStavSchema = z.enum(SALE_STAVY)
export const kanalSchema = z.enum(KANALY)

// Id výprodeje: neuhodnutelný slug ve tvaru nanoid (21 znaků, A-Za-z0-9_-).
export const saleIdSchema = z.string().regex(/^[A-Za-z0-9_-]{21}$/)

export const kontaktySchema = z.object({
  telefon: z
    .string()
    .regex(/^\+?[0-9][0-9 ]{7,18}$/)
    .nullable(),
  email: z.email().nullable(),
})

export const profileSchema = z.object({
  id: z.uuid(),
  jmeno: z.string().min(1).max(80),
  kontakty: kontaktySchema,
})

export const saleSchema = z.object({
  id: saleIdSchema,
  owner_id: z.uuid(),
  nazev: z.string().min(1).max(120),
  mesto: z.string().min(1).max(80),
  kontakty: kontaktySchema,
  expires_at: z.iso.datetime({ offset: true }),
  stav: saleStavSchema,
})

export const itemSchema = z
  .object({
    id: z.uuid(),
    sale_id: saleIdSchema,
    owner_id: z.uuid(),
    cislo: z.int().min(1),
    nazev: z.string().min(1).max(120),
    popis: z.string().max(2000).nullable(),
    cena: z.int().min(0),
    zdarma: z.boolean(),
    stav: itemStavSchema,
  })
  .refine((item) => (item.zdarma ? item.cena === 0 : item.cena > 0), {
    message: 'Cena musí být 0 u položky zdarma a kladná jinak.',
    path: ['cena'],
  })

export const itemPhotoSchema = z.object({
  id: z.uuid(),
  item_id: z.uuid(),
  poradi: z.int().min(0),
  alt: z.string().max(200),
  storage_path: z.string().min(1),
})

export type ItemStav = z.infer<typeof itemStavSchema>
export type SaleStav = z.infer<typeof saleStavSchema>
export type Kanal = z.infer<typeof kanalSchema>
export type Kontakty = z.infer<typeof kontaktySchema>
export type Profile = z.infer<typeof profileSchema>
export type Sale = z.infer<typeof saleSchema>
export type Item = z.infer<typeof itemSchema>
export type ItemPhoto = z.infer<typeof itemPhotoSchema>
