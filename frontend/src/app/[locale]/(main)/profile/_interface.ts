/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import type { ReactNode } from 'react'
import type { IUserInfo } from '@/shared/interfaces/share.interface'

export type ProfileSectionKey = 'account' | 'address' | 'payment'

export interface IProfileSectionContext {
  user: IUserInfo
  onNavigate: (path: string) => void
}

/**
 * Strategy / Registry contract for customer account sections.
 * Teammates can replace or add sections (e.g. address book, saved cards, password)
 * without modifying the profile page layout (Open/Closed Principle).
 */
export interface IProfileSectionStrategy {
  key: ProfileSectionKey
  menuLabelKey: string
  titleKey: string
  descriptionKey: string
  render: (context: IProfileSectionContext) => ReactNode
}
