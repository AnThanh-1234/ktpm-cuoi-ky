/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

export const effects = {
  borderRadius: {
    sm: '2px',
    md: '3px',
    lg: '4px',
    full: '9999px',
  },

  transitions: {
    fast: '120ms ease-in',
    normal: '180ms ease-in-out',
    slow: '260ms ease-in-out',
  },

  shadows: {
    none: 'none',
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 2px 8px rgba(0, 0, 0, 0.08)',
    focus: '0 0 0 2px rgba(238, 77, 45, 0.2)',
    error: '0 0 0 2px rgba(211, 47, 47, 0.16)',
  },
} as const
