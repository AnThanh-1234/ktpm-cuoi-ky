import { OrderStatus, PaymentMethod } from '@/shared/shared.enum'

export interface IOrderLine {
  productId: string
  sellerId: string
  productName: string
  unitPrice: number
  quantity: number
  lineTotal: number
  variantId?: string | null
  variantLabel?: string | null
}

export interface IOrder {
  id: string
  customerId: string
  address: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentUrl: string | null
  subtotal: number
  shippingFee: number
  itemsDiscount: number
  shippingDiscount: number
  total: number
  createdAt: string
  items: IOrderLine[]
  trackingId?: string | null
  paymentReference?: string | null
  voucherCode: string | null
}

export interface ISellerOrder {
  id: string
  address: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  sellerSubtotal: number
  createdAt: string
  items: IOrderLine[]
  trackingId?: string | null
}

export interface ICheckoutResult {
  order: IOrder
  paymentUrl: string | null
  paymentReference: string | null
}

export interface IPromotionPreview {
  subtotal: number
  shippingFee: number
  promotion: {
    itemsDiscount: number
    shippingDiscount: number
    finalPrice: number
    voucherCode: string | null
  }
}
