/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import InitResourceProvider from './_init_resource_provider'
import { MateriaProvider } from './_material-provider'
import { NextIntlProvider } from './_next-intl-provider'
import { ReduxProvider } from './_redux-provider'

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <ReduxProvider>
      <MateriaProvider>
        <NextIntlProvider>
          <InitResourceProvider>{children}</InitResourceProvider>
        </NextIntlProvider>
      </MateriaProvider>
    </ReduxProvider>
  )
}
