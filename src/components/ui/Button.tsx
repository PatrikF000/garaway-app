import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import { ArrowUpRight } from './Icons'

type Variant = 'primary' | 'secondary' | 'red'

type CommonProps = {
  variant?: Variant
  arrow?: boolean
  /** primary: počet pruhů vrat (výchozí 8). Méně pruhů = větší pruhy, pomalejší rozestup. */
  slats?: number
  children: ReactNode
  className?: string
}

type AsLink = CommonProps & { href: string } & Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    'href' | 'children' | 'className'
  >
type AsButton = CommonProps & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'className'
  >

// primary: ink + on-ink; secondary: hairline obrys; red: červená výplň a text ink (nikdy on-ink).
export function Button(props: AsLink | AsButton) {
  const { variant = 'primary', arrow = false, slats: slatCount = 8, children, className, ...rest } = props
  const cls = ['btn', `btn-${variant}`, className].filter(Boolean).join(' ')
  // primary: červené pruhy zakrývají tlačítko; na hover odjedou nahoru jako vrata a odhalí ink.
  const slats =
    variant === 'primary' ? (
      <span
        className="btn-slats"
        aria-hidden="true"
        style={{ '--n': slatCount, '--stagger': `${Math.round(200 / slatCount)}ms` } as CSSProperties}
      >
        {Array.from({ length: slatCount }, (_, i) => (
          <span key={i} className="btn-slat" style={{ '--i': i } as CSSProperties} />
        ))}
      </span>
    ) : null
  const content = (
    <>
      {slats}
      {children}
      {arrow && <ArrowUpRight />}
    </>
  )
  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={cls} {...(rest as Omit<AsLink, keyof CommonProps>)}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...(rest as Omit<AsButton, keyof CommonProps>)}>
      {content}
    </button>
  )
}
