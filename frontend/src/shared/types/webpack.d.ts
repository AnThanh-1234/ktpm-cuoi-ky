/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

// Type declarations for webpack's require.context
interface RequireContext {
  keys(): string[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (id: string): any
  resolve(id: string): string
  id: string
}

declare global {
  namespace NodeJS {
    interface Require {
      context(
        directory: string,
        useSubdirectories?: boolean,
        regExp?: RegExp,
      ): RequireContext
    }
  }
}

export {}
