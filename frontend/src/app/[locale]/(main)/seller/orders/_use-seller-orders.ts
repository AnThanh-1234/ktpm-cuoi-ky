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

/** Next valid transition a Seller can perform according to the BE OrderState machine. */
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

export function isAwaitingOnlinePayment(order: ISellerOrder): boolean {
  return (
    order.status === OrderStatus.PENDING &&
    order.paymentMethod.toLowerCase() !== PaymentMethod.COD
  )
}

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

  const openDetail = (order: ISellerOrder) => setSelectedId(order.id)
  const closeDetail = () => setSelectedId(null)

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
        // Multi-seller orders return 403 from BE; show a friendly dialog instead of redirecting to /403.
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
