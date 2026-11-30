import apiClient from '@/shared/api-client'
import type { components } from '@/shared/types/openapi'

type Schemas = components['schemas']
type CartResponse = Schemas['CartResponse']
type CartDto = Schemas['CartDto']
type ItemDto = Schemas['CartItemDto']
export type CartItem = Omit<
  ItemDto,
  'quantity' | 'unitPrice' | 'isAvailable'
> & {
  quantity: number
  unitPrice: number
  isAvailable: boolean
}
export type Cart = Omit<CartDto, 'items' | 'totalQuantity' | 'subtotal'> & {
  items: CartItem[]
  totalQuantity: number
  subtotal: number
}
type AddItem = Schemas['AddCartItemRequest']
type UpdateItem = Schemas['UpdateCartItemRequest']

const config = {
  skipCancel: true,
  skipHandleBadRequest: true,
  skipHandleNotFound: true,
  skipHandleServerError: true,
  skipHandleTimeout: true,
  skipHandleBadGateway: true,
}

const itemPath = (productId: string) =>
  `/cart/items/${encodeURIComponent(productId)}`

function normalize({ data }: CartResponse): Cart {
  return {
    ...data,
    items: data.items.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      isAvailable: item.isAvailable === true,
    })),
    totalQuantity: Number(data.totalQuantity ?? 0),
    subtotal: Number(data.subtotal ?? 0),
  }
}

export const cartApi = {
  get: async () =>
    normalize(await apiClient.get<CartDto, CartResponse>('/cart', config)),
  add: async (request: AddItem) =>
    normalize(
      await apiClient.post<CartDto, CartResponse>(
        '/cart/items',
        request,
        config,
      ),
    ),
  update: async (productId: string, request: UpdateItem) =>
    normalize(
      await apiClient.put<CartDto, CartResponse>(
        itemPath(productId),
        request,
        config,
      ),
    ),
  remove: async (productId: string) =>
    normalize(
      await apiClient.delete<CartDto, CartResponse>(
        itemPath(productId),
        config,
      ),
    ),
}
