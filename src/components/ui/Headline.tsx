import type { ReactNode } from 'react'

// Červená jen na kartě (tone="red" vyžaduje podklad card) a jen od 24 px: velikosti m, l, xl to splňují.
export function Headline({
  as: Tag = 'h2',
  size = 'l',
  tone = 'ink',
  children,
  className,
}: {
  as?: 'h1' | 'h2' | 'h3'
  size?: 'm' | 'l' | 'xl'
  tone?: 'ink' | 'red'
  children: ReactNode
  className?: string
}) {
  return (
    <Tag
      className={['headline', `headline-${size}`, tone === 'red' && 'headline-red', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Tag>
  )
}
