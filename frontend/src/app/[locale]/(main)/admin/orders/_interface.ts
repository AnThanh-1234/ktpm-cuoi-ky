import { IPageForm } from '@/shared/hooks/use-paginated-list'
import { OrderStatus } from '@/shared/shared.enum'

export type IAdminOrderForm = IPageForm

export interface IAdminOrderAction {
  target: OrderStatus
  labelKey: string
}
