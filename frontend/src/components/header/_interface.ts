/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import type {
  IOptionValue,
  IUserInfo,
} from '@/shared/interfaces/share.interface'

export type { IUserInfo as IHeaderUser }

/** Declarative navigation item bound to a specific user role (Strategy / Registry). */
export interface INavAction {
  key: string
  labelKey: string
  path: string
}

/** Declarative customer avatar dropdown item. */
export interface ICustomerMenuAction {
  key: 'profile' | 'orders' | 'logout'
  labelKey: string
  path?: string
  isDanger?: boolean
}

export interface ISearchBarProps {
  keyword: string
  categoryValue: string
  categoryOptions: IOptionValue[]
  onKeywordChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onSubmit: () => void
}

export interface ICustomerMenuProps {
  user: IUserInfo
  cartCount: number
  onNavigate: (path: string) => void
  onLogout: () => void
}

export interface IRoleNavProps {
  role?: string
  onNavigate: (path: string) => void
}
