import { describe, expect, it } from 'vitest'
import { interestTexts } from '@/lib/i18n/zprava'
import { buildInterestMessage, normalizePhone } from './interest'
import type { Item, Sale } from './model'

const texts = interestTexts()

const sale: Pick<Sale, 'nazev' | 'kontakty'> = {
  nazev: 'Dummy výprodej',
  kontakty: { telefon: '+420 600 000 000', email: 'prodejce@example.com' },
}

const items: Pick<Item, 'cislo' | 'nazev' | 'cena' | 'zdarma'>[] = [
  { cislo: 3, nazev: 'Dummy věc 3', cena: 1200, zdarma: false },
  { cislo: 1, nazev: 'Dummy věc 1', cena: 0, zdarma: true },
  { cislo: 2, nazev: 'Dummy věc 2', cena: 450, zdarma: false },
]

describe('buildInterestMessage', () => {
  it('seřadí položky podle čísla a uvede je s cenou', () => {
    const { text } = buildInterestMessage(sale, items, 'whatsapp', texts)
    const lines = text.split('\n')
    expect(lines[1]).toBe('1. Dummy věc 1, Zdarma')
    expect(lines[2]).toBe('2. Dummy věc 2, 450 Kč')
    expect(lines[3]).toBe('3. Dummy věc 3, 1 200 Kč')
  })

  it('celková cena sčítá jen položky, které nejsou zdarma', () => {
    const { text } = buildInterestMessage(sale, items, 'whatsapp', texts)
    expect(text).toContain('Celkem: 1 650 Kč')
  })

  it('pokud jsou všechny položky zdarma, celkem je Zdarma', () => {
    const free = [{ cislo: 1, nazev: 'Dummy věc 1', cena: 0, zdarma: true }]
    const { text } = buildInterestMessage(sale, free, 'email', texts)
    expect(text).toContain('Celkem: Zdarma')
  })

  it('zpráva tyká a začíná pozdravem bez vykřičníků', () => {
    const { text, subject } = buildInterestMessage(sale, items, 'email', texts)
    expect(text).toContain('Ahoj, mám zájem')
    expect(text).not.toContain('!')
    expect(subject).toBe('Zájem o věci z výprodeje Dummy výprodej')
  })

  it('wa.me URL správně kóduje diakritiku a zalomení řádků', () => {
    const { text, url } = buildInterestMessage(sale, items, 'whatsapp', texts)
    expect(url).not.toBeNull()
    const parsed = new URL(url as string)
    expect(parsed.origin + parsed.pathname).toBe('https://wa.me/420600000000')
    expect(parsed.searchParams.get('text')).toBe(text)
  })

  it('mailto URL nese předmět a text zprávy', () => {
    const { text, subject, url } = buildInterestMessage(sale, items, 'email', texts)
    const parsed = new URL(url as string)
    expect(parsed.protocol).toBe('mailto:')
    expect(parsed.pathname).toBe('prodejce@example.com')
    expect(parsed.searchParams.get('subject')).toBe(subject)
    expect(parsed.searchParams.get('body')).toBe(text)
  })

  it('tel URL používá číslo v mezinárodním tvaru', () => {
    const { url } = buildInterestMessage(sale, items, 'telefon', texts)
    expect(url).toBe('tel:+420600000000')
  })

  it('bez kontaktu pro zvolený kanál je URL null', () => {
    const noContact = { ...sale, kontakty: { telefon: null, email: null } }
    expect(buildInterestMessage(noContact, items, 'whatsapp', texts).url).toBeNull()
    expect(buildInterestMessage(noContact, items, 'email', texts).url).toBeNull()
    expect(buildInterestMessage(noContact, items, 'telefon', texts).url).toBeNull()
  })

  it('odmítne prázdný seznam', () => {
    expect(() => buildInterestMessage(sale, [], 'email', texts)).toThrow(RangeError)
  })
})

describe('normalizePhone', () => {
  it('převede české číslo na tvar s předvolbou 420', () => {
    expect(normalizePhone('600 000 000')).toBe('420600000000')
    expect(normalizePhone('+420 600 000 000')).toBe('420600000000')
    expect(normalizePhone('00420 600 000 000')).toBe('420600000000')
  })
})
