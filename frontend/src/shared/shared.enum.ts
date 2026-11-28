/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

/** Dialog kinds used by the global <Dialog /> */
export enum TypeDialog {
  ERROR = 0,
  CONFIRM = 1,
  NOTIFICATION = 2,
  WARNING = 3,
}

/** Roles; values match the BE claims (Customer | Seller | Admin). */
export enum Role {
  CUSTOMER = 'Customer',
  SELLER = 'Seller',
  ADMIN = 'Admin',
}

/** Mirrors the BE OrderStatus state machine. */
export enum OrderStatus {
  PENDING = 'Pending',
  PAID = 'Paid',
  CONFIRMED = 'Confirmed',
  SHIPPING = 'Shipping',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
}

export enum PaymentMethod {
  COD = 'cod',
  MOMO = 'momo',
}
