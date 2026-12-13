import { describe, expect, it } from 'vitest'
import { LOGO_LETTER_PATHS, LOGO_LETTERS } from '@/components/ui/logo-paths'
import { SLAT_COUNT, T, introSchedule } from './intro-timing'

describe('intro timing', () => {
  it('fáze jdou za sebou v daném pořadí', () => {
    const s = introSchedule()
    expect(s.monoStart).toBeLessThan(s.coverStart)
    expect(s.coverStart).toBeLessThan(s.coverEnd)
    expect(s.coverEnd).toBeLessThan(s.liftStart)
    expect(s.liftStart).toBeLessThan(s.heroStart)
    expect(s.heroStart).toBeLessThan(s.end)
  })

  it('písmena a oblouk doběhnou dřív, než začne monogram', () => {
    const s = introSchedule()
    const lastLetterEnd = T.hold + (LOGO_LETTER_PATHS.length - 1) * T.letterStep + T.letter
    const archEnd = T.hold + T.archDelay + T.archGrow
    expect(lastLetterEnd).toBeLessThanOrEqual(s.monoStart)
    expect(archEnd).toBeLessThanOrEqual(s.monoStart)
  })

  it('hero se rozjede až po zvednutí vrat a poslední proužek dojede před koncem', () => {
    const s = introSchedule()
    expect(s.heroStart - s.liftStart).toBe(T.content)
    expect(s.end).toBe(s.liftStart + (SLAT_COUNT - 1) * T.stagger + T.lift)
  })

  it('celková délka zůstává kolem 7 s z design-system.md', () => {
    expect(introSchedule().end).toBeGreaterThan(6500)
    expect(introSchedule().end).toBeLessThan(7500)
  })
})

describe('logo letters', () => {
  it('sedm písmen spojených mezerou dává celé logo', () => {
    expect(LOGO_LETTER_PATHS).toHaveLength(7)
    expect(LOGO_LETTER_PATHS.join(' ')).toBe(LOGO_LETTERS)
  })
})
