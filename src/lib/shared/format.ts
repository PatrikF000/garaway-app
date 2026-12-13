// Popisky (Zdarma, Kč) přicházejí parametrem z cs.json, ne importem.
export type CzkLabels = { zdarma: string; mena: string }

// Tisíce oddělené nedělitelnou mezerou, číslo a měna také (350 Kč).
const NBSP = ' '

export function formatCzk(cena: number, zdarma: boolean, labels: CzkLabels): string {
  if (zdarma) return labels.zdarma
  if (!Number.isInteger(cena) || cena < 0) {
    throw new RangeError(`Cena musí být celé nezáporné číslo, dostala jsem ${cena}.`)
  }
  const cislo = String(cena).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  return `${cislo}${NBSP}${labels.mena}`
}
