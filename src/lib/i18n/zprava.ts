import type { InterestTexts } from '@/lib/shared'
import { t, type Locale } from './index'

// Texty pro sestavení zprávy „Mám zájem“ z cs.json, předané do lib/shared parametrem.
export function interestTexts(locale?: Locale): InterestTexts {
  return {
    zdarma: t('common.zdarma', locale),
    mena: t('common.mena', locale),
    predmet: t('zprava.predmet', locale),
    uvod: t('zprava.uvod', locale),
    radek: t('zprava.radek', locale),
    celkem: t('zprava.celkem', locale),
    zaver: t('zprava.zaver', locale),
  }
}
