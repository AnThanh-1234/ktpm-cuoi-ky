import { IPageForm } from '@/shared/hooks/use-paginated-list'

export interface IAdminProductForm extends IPageForm {
  keyword: string
}
