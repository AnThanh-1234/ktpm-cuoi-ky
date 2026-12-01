/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IPageForm } from '@/shared/hooks/use-paginated-list'

/** Catalog filters (mirrored in the URL: ?page=2&keyword=phone&categoryId=...&sellerId=...). */
export interface ICatalogForm extends IPageForm {
  keyword: string
  categoryId: string
  sellerId: string
}
