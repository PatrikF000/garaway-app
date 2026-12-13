import { describe, expect, it } from 'vitest'
import { t } from '@/lib/i18n'
import { formatCzk } from './format'

const labels = { zdarma: t('common.zdarma'), mena: t('common.mena') }

describe('formatCzk', () => {
  it('formátuje cenu s Kč a nedělitelnou mezerou', () => {
    expect(formatCzk(350, false, labels)).toBe('350 Kč')
  })

  it('odděluje tisíce mezerou', () => {
    expect(formatCzk(1200, false, labels)).toBe('1 200 Kč')
    expect(formatCzk(1234567, false, labels)).toBe('1 234 567 Kč')
  })

  it('zdarma vrací popisek Zdarma, ne 0 Kč', () => {
    expect(formatCzk(0, true, labels)).toBe('Zdarma')
  })

  it('cena 0 bez příznaku zdarma se zobrazí jako 0 Kč', () => {
    expect(formatCzk(0, false, labels)).toBe('0 Kč')
  })

  it('odmítne necelou nebo zápornou cenu', () => {
    expect(() => formatCzk(10.5, false, labels)).toThrow(RangeError)
    expect(() => formatCzk(-1, false, labels)).toThrow(RangeError)
  })
})
