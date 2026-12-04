/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios, { HttpStatusCode } from 'axios'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { extractErrorMessage } from '@/shared/error-handler'
import { usePaginatedList } from '@/shared/hooks/use-paginated-list'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { ISellerOrder } from '@/shared/interfaces/order.interface'
import { ISearchParamConfig } from '@/shared/interfaces/share.interface'
import {
  OrderStatus,
  PaymentMethod,
  Role,
  TypeDialog,
} from '@/shared/shared.enum'
import {
  hideLoading,
  showDialog,
  showLoading,
  showSnackBar,
} from '@/shared/shared.slice'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { ISellerOrderAction, ISellerOrderForm } from '.'

const PAGE_SIZE = 10

const INITIAL_FORM: ISellerOrderForm = { page: 1 }

const URL_PARAMS: ISearchParamConfig<ISellerOrderForm>[] = [
  { key: 'page', type: 'number' },
]

export const STATUS_LABEL: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: Lang.seller_orders.status_pending,
  [OrderStatus.PAID]: Lang.seller_orders.status_paid,
  [OrderStatus.CONFIRMED]: Lang.seller_orders.status_confirmed,
  [OrderStatus.SHIPPING]: Lang.seller_orders.status_shipping,
  [OrderStatus.DELIVERED]: Lang.seller_orders.status_delivered,
  [OrderStatus.CANCELLED]: Lang.seller_orders.status_cancelled,
}

/**
 * Xác định bước chuyển trạng thái hợp lệ tiếp theo mà Seller được phép thực hiện,
 * khớp chặt với State Machine phía Backend:
 * - `Pending` + `COD` -> `Confirmed` (đơn thanh toán online chưa trả tiền thì không cho xác nhận).
 * - `Paid` -> `Confirmed` -> `Shipping` -> `Delivered`.
 * - Các trạng thái kết thúc (`Delivered`, `Cancelled`) trả về `null`.
 */
export function getNextSellerAction(
  order: ISellerOrder,
): ISellerOrderAction | null {
  switch (order.status) {
    case OrderStatus.PENDING:
      return order.paymentMethod.toLowerCase() === PaymentMethod.COD
        ? {
            target: OrderStatus.CONFIRMED,
            labelKey: Lang.seller_orders.action_confirm,
          }
        : null
    case OrderStatus.PAID:
      return {
        target: OrderStatus.CONFIRMED,
        labelKey: Lang.seller_orders.action_confirm,
      }
    case OrderStatus.CONFIRMED:
      return {
        target: OrderStatus.SHIPPING,
        labelKey: Lang.seller_orders.action_ship,
      }
    case OrderStatus.SHIPPING:
      return {
        target: OrderStatus.DELIVERED,
        labelKey: Lang.seller_orders.action_deliver,
      }
    default:
      return null
  }
}

/** Trả `true` nếu đơn hàng đang chờ khách hoàn tất thanh toán online (MoMo) trước khi Seller có thể xác nhận. */
export function isAwaitingOnlinePayment(order: ISellerOrder): boolean {
  return (
    order.status === OrderStatus.PENDING &&
    order.paymentMethod.toLowerCase() !== PaymentMethod.COD
  )
}

/**
 * Hook quản lý trang Đơn hàng của Seller (`/seller/orders`):
 * - Tải danh sách đơn có chứa sản phẩm thuộc shop hiện tại (phân trang + đồng bộ URL).
 * - Quản lý modal chi tiết đơn hàng (`selected`, `openDetail`, `closeDetail`).
 * - Xử lý chuyển trạng thái đơn kèm hộp thoại xác nhận; bắt riêng mã lỗi `403` cho đơn nhiều Seller
 *   để hiện dialog giải thích thân thiện thay vì điều hướng sang trang `/403`.
 */
export function useSellerOrders() {
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const guard = useRequireRole([Role.SELLER])

  const list = usePaginatedList<ISellerOrder, ISellerOrderForm>({
    url: PathApi.sellerOrders,
    take: PAGE_SIZE,
    initialForm: INITIAL_FORM,
    urlParams: URL_PARAMS,
    enabled: guard.allowed,
  })

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = list.data?.data.find((o) => o.id === selectedId) ?? null

  /** Mở hộp thoại xem chi tiết mặt hàng và địa chỉ giao hàng của đơn. */
  const openDetail = (order: ISellerOrder) => setSelectedId(order.id)
  const closeDetail = () => setSelectedId(null)

  /** Gọi API chuyển trạng thái đơn hàng (`POST /seller/orders/{id}/status`) và tải lại bảng sau khi thành công. */
  const transition = async (order: ISellerOrder, target: OrderStatus) => {
    dispatch(showLoading())
    try {
      const res = await apiClient.post<unknown, IBaseResponse>(
        PathApi.sellerOrderStatus(order.id),
        { status: target },
        { skipHandleForbidden: true },
      )
      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      list.reload()
    } catch (e) {
      if (axios.isAxiosError(e)) {
        // Đơn chứa sản phẩm của nhiều Seller: BE trả 403 -> hiện hộp thoại giải thích thay vì redirect sang /403.
        if (e.response?.status === HttpStatusCode.Forbidden) {
          dispatch(
            showDialog({
              title: trans(Lang.common.error),
              description: trans(Lang.seller_orders.multi_seller_forbidden),
              type: TypeDialog.ERROR,
            }),
          )
        } else if (
          e.response?.status !== HttpStatusCode.BadRequest &&
          e.response?.status !== HttpStatusCode.Conflict &&
          e.response?.status !== HttpStatusCode.NotFound &&
          e.response?.status !== HttpStatusCode.InternalServerError
        ) {
          dispatch(
            showDialog({
              title: trans(Lang.common.error),
              description: extractErrorMessage(e),
              type: TypeDialog.ERROR,
            }),
          )
        }
      }
    } finally {
      dispatch(hideLoading())
    }
  }

  /** Hiện hộp thoại xác nhận trước khi đổi trạng thái đơn hàng để tránh Seller bấm nhầm. */
  const confirmTransition = (
    order: ISellerOrder,
    action: ISellerOrderAction,
  ) => {
    const shortId = order.id.slice(0, 8)
    const targetLabel = trans(STATUS_LABEL[action.target])
    dispatch(
      showDialog({
        type: TypeDialog.CONFIRM,
        description: trans(Lang.seller_orders.confirm_transition, [
          shortId,
          targetLabel,
        ]),
        textLeft: trans(action.labelKey),
        textRight: trans(Lang.common.cancel),
        onLeft: () => transition(order, action.target),
      }),
    )
  }

  return {
    data: list.data,
    loading: list.loading,
    locale,
    guard,
    setPage: list.setPage,
    selected,
    openDetail,
    closeDetail,
    confirmTransition,
  }
}
