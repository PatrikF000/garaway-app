import { formatCzk, type CzkLabels } from './format'
import type { Item, Kanal, Sale } from './model'

// Šablony z cs.json (klíče zprava.*) a popisky předané parametrem.
export type InterestTexts = CzkLabels & {
  predmet: string
  uvod: string
  radek: string
  celkem: string
  zaver: string
}

export type InterestMessage = {
  text: string
  subject: string
  // null, když prodejce pro zvolený kanál nemá kontakt.
  url: string | null
}

type SaleForMessage = Pick<Sale, 'nazev' | 'kontakty'>
type ItemForMessage = Pick<Item, 'cislo' | 'nazev' | 'cena' | 'zdarma'>

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}

// Telefon na mezinárodní tvar bez „+“ (wa.me to vyžaduje). Devítimístné číslo bere jako české.
export function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.length === 9) digits = `420${digits}`
  return digits
}

export function buildInterestMessage(
  sale: SaleForMessage,
  items: ItemForMessage[],
  kanal: Kanal,
  texts: InterestTexts,
): InterestMessage {
  if (items.length === 0) {
    throw new RangeError('Zpráva potřebuje alespoň jednu položku.')
  }

  const sorted = [...items].sort((a, b) => a.cislo - b.cislo)
  const soucet = sorted.reduce((sum, item) => sum + (item.zdarma ? 0 : item.cena), 0)
  const celkem = formatCzk(soucet, soucet === 0, texts)

  const radky = sorted.map((item) =>
    fill(texts.radek, {
      cislo: item.cislo,
      nazev: item.nazev,
      cena: formatCzk(item.cena, item.zdarma, texts),
    }),
  )

  const text = [
    fill(texts.uvod, { vyprodej: sale.nazev }),
    ...radky,
    '',
    fill(texts.celkem, { celkem }),
    '',
    texts.zaver,
  ].join('\n')
  const subject = fill(texts.predmet, { vyprodej: sale.nazev })

  const telefon = sale.kontakty.telefon ? normalizePhone(sale.kontakty.telefon) : null

  let url: string | null = null
  switch (kanal) {
    case 'whatsapp':
      url = telefon ? `https://wa.me/${telefon}?text=${encodeURIComponent(text)}` : null
      break
    case 'email':
      url = sale.kontakty.email
        ? `mailto:${sale.kontakty.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
        : null
      break
    case 'telefon':
      url = telefon ? `tel:+${telefon}` : null
      break
  }

  return { text, subject, url }
}
