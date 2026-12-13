import type { ReactElement } from 'react'

export const TILE_VARIANTS = [1, 2, 3, 4, 5, 6, 7, 8] as const
export type TileVariant = (typeof TILE_VARIANTS)[number]

// Dlaždice podle design-system.md: jen kruh, oblouk (půlkruh nahoře), čtvrtkruh a obdélník.
// Každý prvek je samostatná vrstva (class tile-layer, data-layer) s vlastním transform-origin,
// aby šla animovat zvlášť (transform-box: fill-box, původ v procentech obrysu prvku). Barvy jen přes CSS proměnné.
const C = {
  ink: 'var(--color-ink)',
  card: 'var(--color-card)',
  concrete: 'var(--color-concrete)',
  red: 'var(--color-signal-red)',
}
const layer = (name: string, origin: string) =>
  ({ className: 'tile-layer', 'data-layer': name, style: { transformOrigin: origin } }) as const

const dots = Array.from({ length: 9 }, (_, i) => ({
  cx: 35 + (i % 3) * 40,
  cy: 35 + Math.floor(i / 3) * 40,
  i,
}))

const shapes: Record<TileVariant, () => ReactElement> = {
  // 1. čtvrtkruh v rohu (ink)
  1: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.card} />
      <path {...layer('quarter', '0 0')} d="M0 0H150A150 150 0 0 1 0 150Z" fill={C.ink} />
    </>
  ),
  // 2. červený oblouk na ink s hairline vnitřním obloukem
  2: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.ink} />
      <path {...layer('arch', '50% 100%')} d="M25 150V75A50 50 0 0 1 125 75V150Z" fill={C.red} />
      <path
        {...layer('hairline', '50% 100%')}
        d="M45 150V75A30 30 0 0 1 105 75V150"
        fill="none"
        stroke={C.ink}
        strokeWidth="1.3"
      />
    </>
  ),
  // 3. odstupňované vodorovné proužky
  3: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.card} />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          {...layer(`stripe-${i + 1}`, '0 50%')}
          x="20"
          y={22 + i * 31}
          width={110 - i * 25}
          height={14 - i * 3}
          fill={C.ink}
        />
      ))}
    </>
  ),
  // 4. devět teček, prostřední červená
  4: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.card} />
      {dots.map((d) => (
        <circle
          key={d.i}
          {...layer(`dot-${d.i + 1}`, 'center')}
          cx={d.cx}
          cy={d.cy}
          r="11"
          fill={d.i === 4 ? C.red : C.ink}
        />
      ))}
    </>
  ),
  // 5. půlkruh s koncentrickými kruhy a červeným středem
  5: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.card} />
      <path {...layer('half', '50% 100%')} d="M15 120A60 60 0 0 1 135 120Z" fill={C.ink} />
      <path {...layer('ring', '50% 100%')} d="M35 120A40 40 0 0 1 115 120Z" fill={C.concrete} />
      <path {...layer('core', '50% 100%')} d="M55 120A20 20 0 0 1 95 120Z" fill={C.red} />
    </>
  ),
  // 6. ink oblouk na červené
  6: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.red} />
      <path {...layer('arch', '50% 100%')} d="M25 150V75A50 50 0 0 1 125 75V150Z" fill={C.ink} />
    </>
  ),
  // 7. koncentrické čtvrtkruhy (terč) v rohu
  7: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.ink} />
      <path
        {...layer('q-outer', '100% 100%')}
        d="M150 150H0A150 150 0 0 1 150 0Z"
        fill={C.concrete}
      />
      <path {...layer('q-mid', '100% 100%')} d="M150 150H50A100 100 0 0 1 150 50Z" fill={C.ink} />
      <path {...layer('q-core', '100% 100%')} d="M150 150H100A50 50 0 0 1 150 100Z" fill={C.red} />
    </>
  ),
  // 8. pilulky (obrys, plná, červený puntík)
  8: () => (
    <>
      <rect {...layer('bg', 'center')} width="150" height="150" fill={C.card} />
      <rect
        {...layer('pill-outline', '0 50%')}
        x="25"
        y="25"
        width="100"
        height="40"
        rx="20"
        fill="none"
        stroke={C.ink}
        strokeWidth="1.3"
      />
      <rect
        {...layer('pill-solid', '0 50%')}
        x="25"
        y="85"
        width="70"
        height="40"
        rx="20"
        fill={C.ink}
      />
      <circle {...layer('dot', 'center')} cx="105" cy="105" r="20" fill={C.red} />
    </>
  ),
}

export function Tile({ variant, className }: { variant: TileVariant; className?: string }) {
  return (
    <svg
      className={['tile', `tile-${variant}`, className].filter(Boolean).join(' ')}
      viewBox="0 0 150 150"
      aria-hidden="true"
      focusable="false"
    >
      {shapes[variant]()}
    </svg>
  )
}
