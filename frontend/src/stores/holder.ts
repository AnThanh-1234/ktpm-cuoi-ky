// ==============================
// Store Reference (Global Access)
// ==============================

import { Store } from '@reduxjs/toolkit'

/**
 * Store reference used for accessing Redux store
 * outside of React components (e.g. axios interceptors,
 * socket services, utility modules).
 *
 * IMPORTANT:
 * - `setStore(store)` must be called ONCE during app bootstrap
 *   (usually in `_app.tsx`).
 * - Do NOT import `store` directly in non-React files to avoid
 *   circular dependencies.
 */
let storeRef: Store | null = null

/**
 * Set Redux store reference.
 * Should be called once when the application initializes.
 */
export const setStore = (store: Store) => (storeRef = store)

/**
 * Get Redux store reference.
 * Throws an error if the store has not been initialized yet.
 */
export const getStore = () => {
  if (!storeRef) throw new Error('Store not initialized')
  return storeRef
}
