import { formatCzk } from '@/lib/shared'
import { t } from '@/lib/i18n'

// Cenovka: červená výplň, text ink, zaoblený roh a očko (díra, kterou prosvítá podklad).
export function PriceTag({
  cena,
  zdarma,
  size = 'md',
  className,
}: {
  cena: number
  zdarma: boolean
  size?: 'md' | 'lg'
  className?: string
}) {
  const label = formatCzk(cena, zdarma, { zdarma: t('common.zdarma'), mena: t('common.mena') })
  return (
    <span className={['price-tag', `price-tag-${size}`, className].filter(Boolean).join(' ')}>
      <span className="price-tag-eye" aria-hidden="true" />
      {label}
    </span>
  )
}
