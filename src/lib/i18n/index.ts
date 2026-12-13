import cs from './cs.json'

// Struktura připravená na další jazyky (en): stačí přidat soubor a vybrat ho v `messages`.
export type Locale = 'cs'
export type Messages = typeof cs

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`
}[keyof T & string]

export type MessageKey = Paths<Messages>

const messages: Record<Locale, Messages> = { cs }
export const defaultLocale: Locale = 'cs'

export function t(key: MessageKey, locale: Locale = defaultLocale): string {
  let node: unknown = messages[locale]
  for (const part of key.split('.')) {
    node = (node as Record<string, unknown> | undefined)?.[part]
  }
  return typeof node === 'string' ? node : key
}
