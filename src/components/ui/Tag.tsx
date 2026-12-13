import type { ItemStav } from '@/lib/shared'
import { t } from '@/lib/i18n'

export type TagKind = ItemStav | 'sleva'

// Volné: jade + on-ink; Rezervováno: karta s hairline; Prodáno: ink + on-ink; Sleva: červená + ink.
export function Tag({ kind, className }: { kind: TagKind; className?: string }) {
  return (
    <span className={['tag', `tag-${kind}`, className].filter(Boolean).join(' ')}>
      {t(`item.stav.${kind}`)}
    </span>
  )
}
