// Časy page loaderu a naskočení hera v ms od startu. Jediný zdroj časů (převzato z assets/loader-reference.html,
// přenesená logika, ne kopie kódu). Čte je IntroLoader.tsx; žádné časy nejsou jinde v kódu.

export const SLAT_COUNT = 8

export const T = {
  hold: 500, // beton před prvním pohybem
  letter: 750, // jedno písmeno naskočí zespodu
  letterStep: 70, // odstup mezi písmeny
  archDelay: 850, // oblouk začne růst až po písmenech
  archGrow: 600, // oblouk vyroste
  build: 2000, // fáze stavění; po ní začíná monogram
  monoDelay: 250, // monogram se nejdřív zvětší, pak se g a oblouk přesunou
  monoMove: 950, // přesun g a oblouku doprostřed
  monoOut: 600, // ostatní písmena odjedou dolů
  monoOutStep: 55, // odstup odjezdu ostatních písmen
  mono: 1250, // délka fáze monogramu (před pauzou)
  cover: 300, // pauza před rozšířením oblouku
  coverDur: 1000, // oblouk se rozšíří přes celou obrazovku
  lines: 350, // červená plocha chvíli stojí, objeví se linky proužků
  lift: 1150, // jeden proužek se zvedne nahoru
  stagger: 70, // odstup mezi proužky
  content: 700, // obsah hera naskočí po začátku zvedání
  rise: 700, // naskočení jednoho prvku hera
  riseStep: 90, // odstup mezi prvky hera
  heroArchDelay: 500, // oblouk v dlaždici se zvedne po naskočení
  heroArchDur: 900,
} as const

export function introSchedule(t: typeof T = T) {
  const monoStart = t.hold + t.build
  const coverStart = monoStart + t.mono + t.cover
  const coverEnd = coverStart + t.coverDur
  const liftStart = coverEnd + t.lines
  const heroStart = liftStart + t.content
  const end = liftStart + (SLAT_COUNT - 1) * t.stagger + t.lift
  return { monoStart, coverStart, coverEnd, liftStart, heroStart, end }
}
