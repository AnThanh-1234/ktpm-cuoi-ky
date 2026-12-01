/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IPageForm } from '@/shared/hooks/use-paginated-list'
import { OrderStatus } from '@/shared/shared.enum'

/** Pagination state mirrored in the URL (`?page=2`). */
export type ISellerOrderForm = IPageForm

export interface ISellerOrderAction {
  target: OrderStatus
  labelKey: string
}
