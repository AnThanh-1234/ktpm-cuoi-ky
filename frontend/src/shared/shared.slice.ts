/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import {
  IDialog,
  IDialogLogin,
  ISharedState,
  IUserInfo,
} from './interfaces/share.interface'
import { storeUserInfo } from './local-store/user.store'
import { IToken } from './interfaces/api.interface'
import { AppThunk } from '@/stores'
import { rememberRefreshTokenExpiry, setCookie } from './utils'
import { APP_IS_LOGGED, USER_LANG } from './constants'

/**
 * Shared slice initial state
 * @type {ISharedState}
 */
const initialState: ISharedState = {
  isLoading: false,
  loadingCount: 0,
  dialog: null,
  snackMessage: null,
  dialogLogin: null,
  // Empty on server AND client so the first render matches (no hydration
  // mismatch); `useSessionInit` fills it from localStorage after mount.
  userInfo: null,
  // Only use for UI updates.
  // If checking login status in code logic (e.g. API calls),
  // use checkIsLogged() instead.
  isLogged: true,
}

export const sharedSlice = createSlice({
  name: 'shared',
  initialState,
  reducers: {
    showLoading: (state) => {
      state.loadingCount += 1
      state.isLoading = true
    },
    hideLoading: (state) => {
      state.loadingCount = Math.max(0, state.loadingCount - 1)

      if (state.loadingCount === 0) {
        state.isLoading = false
      }
    },
    resetLoading: (state) => {
      state.loadingCount = 0
      state.isLoading = false
    },
    showDialog: (state, action: PayloadAction<IDialog>) => {
      state.dialog = { ...action.payload }
    },
    hideDialog: (state) => {
      state.dialog = null
    },
    showDialogLogin: (state, action: PayloadAction<IDialogLogin>) => {
      state.dialogLogin = { ...action.payload }
    },
    hideDialogLogin: (state) => {
      state.dialogLogin = null
    },
    showSnackBar: (state, action: PayloadAction<string>) => {
      state.snackMessage = action.payload
    },
    hideSnackBar: (state) => {
      state.snackMessage = null
    },
    setUserInfo: (state, action: PayloadAction<IUserInfo | null>) => {
      state.userInfo = action.payload
    },
    setLogged: (state, action: PayloadAction<boolean>) => {
      state.isLogged = action.payload
      // Clear user info
      if (!action.payload) {
        state.userInfo = null
        storeUserInfo(null)
      }
    },
  },
})

/**
 * Handle login data after successful authentication.
 *
 * - Save user information to local storage.
 * - Update user info in Redux store.
 * - Mark user as logged in.
 * - Remember refresh token expiry time for later validation/refresh.
 *
 * @param dataUser - Token and user information returned from login API
 */
export const setDataLogged = (dataUser: IToken): AppThunk => {
  return (dispatch) => {
    if (dataUser.user) {
      storeUserInfo(dataUser.user)
      dispatch(setUserInfo(dataUser.user))
      dispatch(setLogged(true))

      // Set APP_IS_LOGGED cookie so client-side checkIsLogged() reflects the
      // logged-in state immediately, without waiting for the proxy to mirror it.
      setCookie(APP_IS_LOGGED, 'true')

      // Mirror the user's language into both USER_LANG (read by the
      // proxy middleware) and NEXT_LOCALE (read by next-intl's locale
      // detection). Keeping them in sync prevents redirect loops.
      if (dataUser.user.language) {
        setCookie(USER_LANG, dataUser.user.language, {
          maxAgeSeconds: 31536000,
        })
        setCookie('NEXT_LOCALE', dataUser.user.language, {
          maxAgeSeconds: 31536000,
        })
      }
    }
    rememberRefreshTokenExpiry(dataUser.expiresInRefreshToken)
  }
}

export const {
  resetLoading,
  showLoading,
  hideLoading,
  showDialog,
  showDialogLogin,
  hideDialogLogin,
  hideDialog,
  setUserInfo,
  setLogged,
  hideSnackBar,
  showSnackBar,
} = sharedSlice.actions

export default sharedSlice.reducer
