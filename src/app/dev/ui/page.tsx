import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { t } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'dev / ui',
  robots: { index: false, follow: false },
}

const colors = [
  'concrete',
  'card',
  'photo-placeholder',
  'ink',
  'on-ink',
  'signal-red',
  'jade',
  'muted',
] as const
const darkText = new Set(['ink', 'jade', 'muted'])
const spaces = [1, 2, 3, 4, 5, 6, 7, 8] as const

const section = { marginBlock: 'var(--space-6)' } as const
const label = { fontSize: 14, color: 'var(--color-muted)', margin: 0 } as const

export default function DevUiPage() {
  if (process.env.NODE_ENV === 'production') notFound()

  const fonts = [
    { key: 'display' as const, family: 'var(--font-display)', weight: 800, display: true },
    { key: 'display700' as const, family: 'var(--font-display)', weight: 700, display: true },
    { key: 'sans400' as const, family: 'var(--font-sans)', weight: 400, display: false },
    { key: 'sans600' as const, family: 'var(--font-sans)', weight: 600, display: false },
    { key: 'sans700' as const, family: 'var(--font-sans)', weight: 700, display: false },
  ]

  return (
    <main style={{ maxWidth: 'var(--grid-max)', margin: '0 auto', padding: 'var(--space-5)' }}>
      <h1 style={{ fontSize: 'clamp(40px, 9vw, 80px)' }}>{t('dev.titulek')}</h1>

      <section style={section}>
        <h2 style={{ fontSize: 24, marginBottom: 'var(--space-4)' }}>{t('dev.barvy')}</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(var(--grid-cols), 1fr)',
            gap: 'var(--grid-gap)',
          }}
        >
          {colors.map((c) => (
            <div
              key={c}
              style={{
                background: `var(--color-${c})`,
                color: darkText.has(c) ? 'var(--color-on-ink)' : 'var(--color-ink)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--hairline)',
                padding: 'var(--space-4)',
                minHeight: 96,
                fontWeight: 600,
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </section>

      <section style={section}>
        <h2 style={{ fontSize: 24, marginBottom: 'var(--space-4)' }}>{t('dev.pisma')}</h2>
        <div style={{ display: 'grid', gap: 'var(--space-5)' }}>
          {fonts.map((f) => (
            <div
              key={f.key}
              style={{
                background: 'var(--color-card)',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <p style={label}>{t(`dev.${f.key}`)}</p>
              <p
                style={{
                  margin: 0,
                  fontFamily: f.family,
                  fontWeight: f.weight,
                  fontSize: f.display ? 28 : 20,
                  letterSpacing: f.display ? 'var(--tracking-display)' : undefined,
                  textTransform: f.display ? 'uppercase' : undefined,
                }}
              >
                {t('dev.diakritika')}
              </p>
            </div>
          ))}
          <p
            style={{
              margin: 0,
              color: 'var(--color-signal-red)',
              background: 'var(--color-card)',
              padding: 'var(--space-4)',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: 'var(--tracking-display)',
            }}
          >
            {t('dev.diakritika')}
          </p>
        </div>
      </section>

      <section style={section}>
        <h2 style={{ fontSize: 24, marginBottom: 'var(--space-4)' }}>{t('dev.mezery')}</h2>
        {spaces.map((n) => (
          <div
            key={n}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              marginBottom: 'var(--space-2)',
            }}
          >
            <div
              style={{
                width: `var(--space-${n})`,
                height: 'var(--space-3)',
                background: 'var(--color-ink)',
              }}
            />
            <span style={label}>space-{n}</span>
          </div>
        ))}
      </section>

      <section style={section}>
        <h2 style={{ fontSize: 24, marginBottom: 'var(--space-4)' }}>{t('dev.radiusy')}</h2>
        <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
          {(['sm', 'md'] as const).map((r) => (
            <div
              key={r}
              style={{
                width: 96,
                height: 64,
                background: 'var(--color-card)',
                border: '1px solid var(--hairline)',
                borderRadius: `var(--radius-${r})`,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {r}
            </div>
          ))}
        </div>
      </section>

      <section style={section}>
        <h2 style={{ fontSize: 24, marginBottom: 'var(--space-4)' }}>{t('dev.mrizka')}</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(var(--grid-cols), 1fr)',
            gap: 'var(--grid-gap)',
          }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              style={{
                aspectRatio: '1',
                background: 'var(--color-photo-placeholder)',
                borderRadius: 'var(--radius-sm)',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
              }}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
