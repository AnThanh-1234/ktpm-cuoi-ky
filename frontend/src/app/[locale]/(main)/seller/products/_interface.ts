/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IPageForm } from '@/shared/hooks/use-paginated-list'

/** List filters (mirrored in the URL: ?page=2&keyword=phone). */
export interface ISellerProductForm extends IPageForm {
  keyword: string
}

/** Text of the create/edit form (numbers stay strings while typing). */
export interface IProductFormState {
  name: string
  description: string
  price: string
  categoryId: string
  stock: string
  imageUrls: string[]
}

export type ProductFormTextField = Exclude<keyof IProductFormState, 'imageUrls'>

export type ProductFormField = keyof IProductFormState

export type ProductFormErrors = Partial<Record<ProductFormField, string>>
