import Link from 'next/link'
import type { Item } from '@/lib/shared'
import { formatCzk } from '@/lib/shared'
import { t } from '@/lib/i18n'
import { Tag } from './Tag'

// Řádek rejstříku: číslo, název, cena, stav, hairline linka dole. Cena na betonu je v ink (ne červená).
export function IndexRow({
  item,
  href,
  className,
}: {
  item: Item
  href?: string
  className?: string
}) {
  const sold = item.stav === 'prodano'
  const cena = formatCzk(item.cena, item.zdarma, {
    zdarma: t('common.zdarma'),
    mena: t('common.mena'),
  })
  const nazev = href ? (
    <Link href={href} className="index-row-link">
      {item.nazev}
    </Link>
  ) : (
    item.nazev
  )
  return (
    <div className={['index-row', sold && 'index-row-sold', className].filter(Boolean).join(' ')}>
      <span className="index-row-num">{String(item.cislo).padStart(2, '0')}</span>
      <span className="index-row-title">{nazev}</span>
      <span className="index-row-price">{cena}</span>
      <Tag kind={item.stav} className="index-row-tag" />
    </div>
  )
}
