export type VoucherKind = 'None' | 'Fixed' | 'Percentage'

export interface IVoucher {
  code: string
  kind: VoucherKind
  value: number
  minimumSubtotal: number
  expiresAt: string | null
  freeShipping: boolean
  isActive: boolean
}

export interface IVoucherForm {
  code: string
  kind: VoucherKind
  value: string
  minimumSubtotal: string
  /** yyyy-MM-dd or '' (no expiry) */
  expiresAt: string
  freeShipping: boolean
  isActive: boolean
  /** true while editing an existing voucher (code is read-only). */
  editing: boolean
}
