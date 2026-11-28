/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { IUserInfo } from '../interfaces/share.interface'
import { isBrowser } from '../utils'

export const STORAGE_KEYS = {
  USER_INFO: 'app_user_info',
} as const

/**
 * get user info
 */
export function getUserInfo(): IUserInfo | null {
  if (!isBrowser()) return null

  const raw = localStorage.getItem(STORAGE_KEYS.USER_INFO)
  if (!raw) return null

  try {
    return JSON.parse(raw) as IUserInfo
  } catch {
    return null
  }
}

/**
 * Store user info
 */
export function storeUserInfo(user: IUserInfo | null): void {
  if (!isBrowser()) return
  if (!user) {
    localStorage.removeItem(STORAGE_KEYS.USER_INFO)
    return
  }
  localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(user))
}

/**
 * Update part of user info
 */
export function updateUserInfo(partial: Partial<IUserInfo>): IUserInfo | null {
  if (!isBrowser()) return null

  const current = getUserInfo()
  if (!current) return null

  const updated = {
    ...current,
    ...partial,
  }

  storeUserInfo(updated)
  return updated
}

/**
 * Delete user info (logout)
 */
export function clearUserInfo(): void {
  if (!isBrowser()) return
  localStorage.removeItem(STORAGE_KEYS.USER_INFO)
}
