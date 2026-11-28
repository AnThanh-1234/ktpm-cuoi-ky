/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { NextIntlClientProvider } from 'next-intl'

export function NextIntlProvider({ children }: { children: React.ReactNode }) {
  return <NextIntlClientProvider>{children}</NextIntlClientProvider>
}
