/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { StaticImport } from 'next/dist/shared/lib/get-img-props'
import { ButtonType } from '@/components/buttons'
import { TypeDialog } from '../shared.enum'
import React from 'react'
import { AutocompleteInputChangeReason } from '@mui/material'
import { TLeaveGuardMessage, TSearchParamType } from '../types/share.type'

/**
 * A stateful "block before leaving" guard contributed by a screen
 * (e.g. checkout-in-progress, dirty forms). Consulted by `pushScreen` /
 * `requestLeaveConfirm` in `utils.router`.
 */
export interface ILeaveGuard {
  id: string
  isActive: () => boolean
  message?: TLeaveGuardMessage
  onConfirm?: () => void
  priority?: number
  /**
   * When true (default), navigation with `skipConfirm` bypasses this
   * guard. Set false for hard guards that must always prompt.
   */
  skippable?: boolean
  /**
   * When true, navigation also prompts for logged-out users.
   * Default false: guests have nothing to save.
   */
  appliesWhenLoggedOut?: boolean
}

export interface IRouter {
  icon?: StaticImport
  name: string // Route display name
  path: string // URL path

  // If true and the user is not logged in, go to the login screen.
  isPrivate: boolean // Does this route require login

  // If true, access is denied once already logged in (e.g. login page).
  isAuth: boolean // Default is false, used to check auth status

  // Roles allowed on this route (empty = any logged-in user).
  roles?: string[]
}

export interface IDialog {
  title?: string
  hideTitle?: boolean
  description: string
  descriptionAlign?: 'left' | 'right' | 'center'
  titleAlign?: 'left' | 'right' | 'center'
  renderContent?: () => React.ReactNode
  useTrans?: boolean
  color?: string
  widthLeftButton?: number
  iconCloseColor?: string
  borderColor?: string
  type?: TypeDialog
  textRight?: string
  textLeft?: string
  typeButtonLeft?: ButtonType
  typeButtonRight?: ButtonType
  closeAsLeftAction?: boolean
  buttonLeftDisable?: boolean
  buttonRightDisable?: boolean
  iconType?: 'primary' | 'danger' | 'warning'
  onLeft?: () => void
  onRight?: () => void
  onClose?: () => void
}

export interface IDialogLogin {
  title?: string
  description?: string
  closeAsOnAction?: boolean
  onAction?: () => void
  onClose?: () => void
}

/**
 * User information (BE: Identity module, claims Customer | Seller | Admin)
 */
export interface IUserInfo {
  id: string
  email: string
  name: string
  role: string
  language: string
}

export interface ISharedState {
  isLoading: boolean
  loadingCount: number
  snackMessage: string | null
  dialog: IDialog | null
  dialogLogin: IDialogLogin | null
  userInfo: IUserInfo | null
  // Only use for UI updates.
  // If checking login status in code logic (e.g. API calls),
  // use checkIsLogged() instead.
  isLogged: boolean
}

export interface IItemTab {
  label: string
  title?: string
  children?: React.ReactNode
  path?: string
  icon?: any
  iconActive?: any
  items?: IItemTab[]
}

export interface IOptionValue {
  value: number | string
  label: string
  variantLabel?: string
  isNotTrans?: boolean
  startIcon?: React.ReactNode
  isInput?: boolean
  metadata?: Record<string, any>
  isMaster?: boolean
}

export interface IOptionConfig<T> {
  loading?: boolean
  key: T
  label?: string
  options: any[]
  onChange: (value: any) => void
  disable?: boolean
  type?: 'select' | 'autocomplete' | 'tab' | 'input'

  // Only type autocomplete
  onSearch?: (
    kw: string,
    v: IOptionValue,
    reason: AutocompleteInputChangeReason,
  ) => void
  onLoadMore?: () => void
}

export interface ISearchParamConfig<T> {
  key: keyof T
  type: TSearchParamType
  options?: IOptionValue[]
}
