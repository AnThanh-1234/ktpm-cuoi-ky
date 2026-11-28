/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { notFound } from 'next/navigation'

export default function CatchAll() {
  // Catches all unmatched paths under [locale] and
  // triggers the nearest not-found.tsx (app/[locale]/(main)/not-found.tsx)
  notFound()
}
