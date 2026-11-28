/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import sharedReducer from '@/shared/shared.slice'
import { configureStore } from '@reduxjs/toolkit'
import { Action, ThunkAction } from '@reduxjs/toolkit'

export const store = configureStore({
  reducer: {
    shared: sharedReducer,
  },
  // Disable serializable check because we may store non-serializable
  // values such as AbortController instances, etc.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
})

// Root state type
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
// Generic thunk type
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>
// Async thunk helper type
export type AsyncThunk<R = void> = AppThunk<Promise<R>>
