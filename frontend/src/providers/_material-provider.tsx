/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { customMuiTheme } from '@/theme'
import { ThemeProvider } from '@mui/material'

export function MateriaProvider({ children }: { children: React.ReactNode }) {
  return <ThemeProvider theme={customMuiTheme}>{children}</ThemeProvider>
}
