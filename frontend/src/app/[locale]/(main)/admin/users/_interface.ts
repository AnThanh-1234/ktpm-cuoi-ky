/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IPageForm } from '@/shared/hooks/use-paginated-list'

/** Row returned by BE `GET /admin/users` (UserSummary). */
export interface IAdminUser {
  id: string
  name: string
  email: string
  role: string
  isLocked: boolean
  createdAt: string
}

/** List filters (mirrored in the URL: ?page=2&keyword=an&role=Seller). */
export interface IUserAdminForm extends IPageForm {
  keyword: string
  role: string
}

export type UserAdminView = 'table' | 'grid'
