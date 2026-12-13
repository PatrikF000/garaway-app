import { describe, expect, it } from 'vitest'
import {
  itemSchema,
  itemPhotoSchema,
  profileSchema,
  saleSchema,
  type Item,
  type ItemPhoto,
} from '@/lib/shared'
import { mockProfile, mockSales } from './sales'

const NOW = new Date('2026-12-13T12:00:00+01:00')

const photosOf = (item: Item, photos: ItemPhoto[]) =>
  photos.filter((photo) => photo.item_id === item.id)

describe('mock data', () => {
  it('všechna data odpovídají zod schématům', () => {
    expect(() => profileSchema.parse(mockProfile)).not.toThrow()
    for (const set of Object.values(mockSales)) {
      expect(() => saleSchema.parse(set.sale)).not.toThrow()
      set.items.forEach((item) => expect(() => itemSchema.parse(item)).not.toThrow())
      set.photos.forEach((photo) => expect(() => itemPhotoSchema.parse(photo)).not.toThrow())
    }
  })

  it.each(['dozen', 'thirty'] as const)('sada %s má povinné případy', (key) => {
    const { items, photos } = mockSales[key]
    expect(items).toHaveLength(key === 'dozen' ? 12 : 30)

    expect(items.some((item) => item.zdarma && item.cena === 0)).toBe(true)
    expect(items.some((item) => item.stav === 'rezervovano')).toBe(true)
    expect(items.some((item) => item.stav === 'prodano')).toBe(true)
    expect(items.some((item) => photosOf(item, photos).length >= 12)).toBe(true)
    expect(items.some((item) => photosOf(item, photos).length === 0)).toBe(true)
  })

  it('stavové sady: prázdná, vypršelá, vše prodáno', () => {
    expect(mockSales.empty.items).toHaveLength(0)
    expect(new Date(mockSales.expired.sale.expires_at) < NOW).toBe(true)
    expect(new Date(mockSales.dozen.sale.expires_at) > NOW).toBe(true)
    expect(mockSales.allSold.items.every((item) => item.stav === 'prodano')).toBe(true)
  })

  it('každá položka patří svému výprodeji a má unikátní číslo', () => {
    for (const set of Object.values(mockSales)) {
      const cisla = set.items.map((item) => item.cislo)
      expect(new Set(cisla).size).toBe(cisla.length)
      set.items.forEach((item) => expect(item.sale_id).toBe(set.sale.id))
    }
  })
})
