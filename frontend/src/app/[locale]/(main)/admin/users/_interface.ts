/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IPaginate } from '@/components/pagination'
import { IOptionValue } from '@/shared/interfaces/share.interface'

/** Row returned by BE `GET /admin/users` (UserSummary). */
export interface IAdminUser {
  id: string
  name: string
  email: string
  role: string
  isLocked: boolean
  createdAt: string
}

export interface IUserAdminState {
  keyword: string
  role: IOptionValue
  page: number
  data: IPaginate<IAdminUser> | null
}
