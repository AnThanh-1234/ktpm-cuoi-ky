/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

/**
 * Z-index layering system
 * Ensures proper stacking order for overlays, modals, dropdowns
 *
 */
export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  header: 1030,
  modalBackdrop: 1300,
  modal: 1310,
  popover: 1060,
  tooltip: 1070,
} as const
