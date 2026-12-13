import { t } from '@/lib/i18n'
import { LOGO_ARCH, LOGO_G, LOGO_LETTERS, LOGO_VIEWBOX } from './logo-paths'

// Wordmark ze souboru assets/garaway-logo-basic.svg (křivky převzaté, nepřekreslené).
export function Logo({ height = 32, className }: { height?: number; className?: string }) {
  return (
    <svg
      className={className}
      viewBox={LOGO_VIEWBOX}
      height={height}
      role="img"
      aria-label={t('a11y.logo')}
    >
      <path fill="var(--color-ink)" d={LOGO_LETTERS} />
      <path fill="var(--color-signal-red)" d={LOGO_ARCH} />
    </svg>
  )
}

// Monogram „g“ s obloukem: složení jako ve fázi 3 loaderu (g +2091, oblouk −2091).
export function LogoMark({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="2023 -880 1400 1400"
      width={size}
      height={size}
      role="img"
      aria-label={t('a11y.logo')}
    >
      <rect x="2023" y="-880" width="1400" height="1400" rx="280" fill="var(--color-concrete)" />
      <path fill="var(--color-ink)" transform="translate(2091 0)" d={LOGO_G} />
      <path fill="var(--color-signal-red)" transform="translate(-2091 0)" d={LOGO_ARCH} />
    </svg>
  )
}
