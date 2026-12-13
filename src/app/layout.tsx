import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { t } from '@/lib/i18n'
import '@/css/globals.css'

export const metadata: Metadata = {
  title: t('meta.title'),
  description: t('meta.description'),
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="cs">
      <body>{children}</body>
    </html>
  )
}
