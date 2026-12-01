/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IPageForm } from '@/shared/hooks/use-paginated-list'

/** List filters (mirrored in the URL: ?page=2&keyword=phone). */
export interface ISellerProductForm extends IPageForm {
  keyword: string
}

/** One option tier (max 2 per product, e.g. Size -> [M, L]; Color -> [Black, Red]). */
export interface IOptionGroupDraft {
  name: string
  values: string[]
  pendingValue: string
}

/** Per-SKU editable fields keyed by normalized attribute combination. */
export interface ISkuCellDraft {
  id?: string
  price: string
  stock: string
  sku: string
  imageUrl: string
}

/** Generated row in the SKU matrix table. */
export interface ISkuRow {
  key: string
  label: string
  values: string[]
  attributes: Record<string, string>
  cell: ISkuCellDraft
}

/** Bulk quick-fill inputs for "Áp dụng cho tất cả". */
export interface IBulkSkuDraft {
  price: string
  stock: string
  sku: string
}

/** Text of the create/edit form (numbers stay strings while typing). */
export interface IProductFormState {
  name: string
  description: string
  price: string
  categoryId: string
  stock: string
  imageUrls: string[]
  optionGroups: IOptionGroupDraft[]
  skuMap: Record<string, ISkuCellDraft>
}

export type ProductFormTextField = Exclude<
  keyof IProductFormState,
  'imageUrls' | 'optionGroups' | 'skuMap'
>

export type ProductFormField = ProductFormTextField | 'imageUrls' | 'variants'

export type ProductFormErrors = Partial<Record<ProductFormField, string>>
