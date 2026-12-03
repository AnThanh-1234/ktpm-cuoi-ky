/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

export interface ICartItem {
  productId: string
  name: string
  unitPrice: number
  quantity: number
  variantId?: string | null
  variantLabel?: string | null
  imageUrl?: string | null
  sku?: string | null
  isAvailable: boolean
}

export interface ICart {
  customerId: string
  items: ICartItem[]
  totalQuantity: number
  subtotal: number
}

export interface IAddCartItemRequest {
  productId: string
  quantity: number
  variantId?: string | null
}

export interface IUpdateCartItemRequest {
  quantity: number
}
