/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import '@/assets/styles/globals.css'
import type { Metadata, Viewport } from 'next'
import { hasLocale } from 'next-intl'
import { routing } from '@/app/routes'
import { notFound } from 'next/navigation'
import { Provider } from '@/providers'
import { Noto_Sans } from 'next/font/google'
import { commonStyles } from '@/shared/shared.styles'

export const metadata: Metadata = {
  title: 'Ecommerce',
  description: 'Ecommerce web (KTPM)',
  icons: {
    icon: '/favicon.ico',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

// Noto Sans with the Vietnamese subset, exposed as a CSS variable
export const fontNotoSans = Noto_Sans({
  variable: '--font-noto_sans',
  subsets: ['latin', 'vietnamese'],
})

export default async function RootLayout({ children, params }: Props) {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params
  // If not, return a 404 page
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  return (
    <html lang={locale}>
      <Provider>
        <body
          style={commonStyles.body}
          className={`${fontNotoSans.variable} antialiased`}
        >
          {children}
        </body>
      </Provider>
    </html>
  )
}
