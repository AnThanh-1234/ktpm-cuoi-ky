/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import type { ICartItem } from '@/shared/interfaces/cart.interface'

export interface ICartItemRowProps {
  item: ICartItem
  busy: boolean
  money: (amount: number) => string
  onQuantity: (quantity: number) => void
  onRemove: () => void
}
