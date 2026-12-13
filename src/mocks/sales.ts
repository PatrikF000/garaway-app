import type { Item, ItemPhoto, Profile, Sale } from '@/lib/shared'

// Mock data ve tvaru DB modelu (fáze 1). Fotky jsou jeden placeholder, cesty drží tvar userId/saleId/itemId/…

const OWNER_ID = '0b6a7c1e-3f2d-4a8b-9c1d-000000000001'
const ACTIVE_UNTIL = '2027-01-31T23:59:59+01:00'
const EXPIRED_AT = '2026-11-30T23:59:59+01:00'

export const mockProfile: Profile = {
  id: OWNER_ID,
  jmeno: 'Dummy prodejce',
  kontakty: { telefon: '+420 600 000 000', email: 'prodejce@example.com' },
}

const pad = (value: number, width: number) => String(value).padStart(width, '0')

// UUID s pevným tvarem: set (4 číslice) + číslo položky/fotky.
const itemId = (setNo: number, cislo: number) =>
  `00000000-0000-4000-8000-${pad(setNo, 4)}${pad(cislo, 8)}`
const photoId = (setNo: number, cislo: number, poradi: number) =>
  `00000000-0000-4000-9000-${pad(setNo, 4)}${pad(cislo * 100 + poradi, 8)}`

type MockSet = { sale: Sale; items: Item[]; photos: ItemPhoto[] }

function buildSet(setNo: number, sale: Omit<Sale, 'owner_id'>, count: number): MockSet {
  const items: Item[] = []
  const photos: ItemPhoto[] = []
  const fullSale: Sale = { ...sale, owner_id: OWNER_ID }

  for (let cislo = 1; cislo <= count; cislo++) {
    const id = itemId(setNo, cislo)
    // Pevné případy: 1 zdarma, 2 rezervováno, 3 prodáno, 4 s 14 fotkami (karta jich ukáže 12), 5 bez fotky.
    let stav: Item['stav'] = 'volne'
    let zdarma = false
    let cena = (((cislo * 137) % 40) + 1) * 50
    let pocetFotek = 1 + (cislo % 3)

    if (cislo === 1) {
      zdarma = true
      cena = 0
    } else if (cislo === 2) {
      stav = 'rezervovano'
      cena = 450
    } else if (cislo === 3) {
      stav = 'prodano'
      cena = 1200
    } else if (cislo === 4) {
      cena = 800
      pocetFotek = 14
    } else if (cislo === 5) {
      cena = 150
      pocetFotek = 0
    } else if (cislo % 7 === 0) {
      stav = 'prodano'
    }

    items.push({
      id,
      sale_id: fullSale.id,
      owner_id: OWNER_ID,
      cislo,
      nazev: `Dummy věc ${cislo}`,
      popis: cislo % 5 === 0 ? null : `Popis dummy věci ${cislo}.`,
      cena,
      zdarma,
      stav,
    })

    for (let poradi = 0; poradi < pocetFotek; poradi++) {
      photos.push({
        id: photoId(setNo, cislo, poradi),
        item_id: id,
        poradi,
        alt: `Dummy věc ${cislo}, fotka ${poradi + 1}`,
        storage_path: `${OWNER_ID}/${fullSale.id}/${id}/${poradi + 1}.webp`,
      })
    }
  }

  return { sale: fullSale, items, photos }
}

// Všechny sady mají stejný tvar; položky 1–5 nesou povinné případy (zdarma, rezervováno, prodáno, 12+ fotek, bez fotky).
export const mockSaleDozen = buildSet(
  1,
  {
    id: 'Vyprodej12aXk9Lq2ZtMw',
    nazev: 'Dummy výprodej 12',
    mesto: 'Brno',
    kontakty: mockProfile.kontakty,
    expires_at: ACTIVE_UNTIL,
    stav: 'publikovany',
  },
  12,
)

export const mockSaleThirty = buildSet(
  2,
  {
    id: 'Vyprodej30bQw7Rn4YpJd',
    nazev: 'Dummy výprodej 30',
    mesto: 'Praha',
    kontakty: mockProfile.kontakty,
    expires_at: ACTIVE_UNTIL,
    stav: 'publikovany',
  },
  30,
)

// Stavy pro F1.11: prázdný, vypršelý a vše prodáno.
export const mockSaleEmpty = buildSet(
  3,
  {
    id: 'Prazdny00cTz8Bv3HgKs1',
    nazev: 'Dummy prázdný výprodej',
    mesto: 'Brno',
    kontakty: mockProfile.kontakty,
    expires_at: ACTIVE_UNTIL,
    stav: 'publikovany',
  },
  0,
)

export const mockSaleExpired = buildSet(
  4,
  {
    id: 'Vyprsely0dFg5Jk2Lm7Nq',
    nazev: 'Dummy vypršelý výprodej',
    mesto: 'Brno',
    kontakty: mockProfile.kontakty,
    expires_at: EXPIRED_AT,
    stav: 'publikovany',
  },
  3,
)

const allSoldSet = buildSet(
  5,
  {
    id: 'VseProdano0eRt4Wy6Zx3',
    nazev: 'Dummy vyprodaný výprodej',
    mesto: 'Brno',
    kontakty: mockProfile.kontakty,
    expires_at: ACTIVE_UNTIL,
    stav: 'publikovany',
  },
  4,
)

// Vše prodáno: všechny položky mají stav prodano.
export const mockSaleAllSold: MockSet = {
  ...allSoldSet,
  items: allSoldSet.items.map((item) => ({ ...item, stav: 'prodano' as const })),
}

export const mockSales = {
  dozen: mockSaleDozen,
  thirty: mockSaleThirty,
  empty: mockSaleEmpty,
  expired: mockSaleExpired,
  allSold: mockSaleAllSold,
}
