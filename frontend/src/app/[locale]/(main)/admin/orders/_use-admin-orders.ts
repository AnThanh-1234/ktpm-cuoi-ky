'use client'

import axios, { HttpStatusCode } from 'axios'
import { useState } from 'react'
import { usePaginatedList } from '@/shared/hooks/use-paginated-list'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { ISearchParamConfig } from '@/shared/interfaces/share.interface'
import { IOrder } from '@/shared/interfaces/order.interface'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { PathApi } from '@/shared/constants'
import apiClient from '@/shared/api-client'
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
import { Lang } from '@/i18n/lang'
import { extractErrorMessage } from '@/shared/error-handler'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { IAdminOrderAction, IAdminOrderForm } from '.'

const INITIAL_FORM: IAdminOrderForm = { page: 1 }
const URL_PARAMS: ISearchParamConfig<IAdminOrderForm>[] = [
  { key: 'page', type: 'number' },
]

export const STATUS_LABEL: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: Lang.admin_orders.status_pending,
  [OrderStatus.PAID]: Lang.admin_orders.status_paid,
  [OrderStatus.CONFIRMED]: Lang.admin_orders.status_confirmed,
  [OrderStatus.SHIPPING]: Lang.admin_orders.status_shipping,
  [OrderStatus.DELIVERED]: Lang.admin_orders.status_delivered,
  [OrderStatus.CANCELLED]: Lang.admin_orders.status_cancelled,
}

export function getNextAdminAction(order: IOrder): IAdminOrderAction | null {
  switch (order.status) {
    case OrderStatus.PENDING:
      return order.paymentMethod.toLowerCase() === PaymentMethod.COD
        ? {
            target: OrderStatus.CONFIRMED,
            labelKey: Lang.admin_orders.action_confirm,
          }
        : null
    case OrderStatus.PAID:
      return {
        target: OrderStatus.CONFIRMED,
        labelKey: Lang.admin_orders.action_confirm,
      }
    case OrderStatus.CONFIRMED:
      return {
        target: OrderStatus.SHIPPING,
        labelKey: Lang.admin_orders.action_ship,
      }
    case OrderStatus.SHIPPING:
      return {
        target: OrderStatus.DELIVERED,
        labelKey: Lang.admin_orders.action_deliver,
      }
    default:
      return null
  }
}

export function useAdminOrders() {
  const dispatch = useAppDispatch()
  const guard = useRequireRole([Role.ADMIN])
  const list = usePaginatedList<IOrder, IAdminOrderForm>({
    url: PathApi.adminOrders,
    take: 10,
    initialForm: INITIAL_FORM,
    urlParams: URL_PARAMS,
    enabled: guard.allowed,
  })

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected =
    list.data?.data.find((order) => order.id === selectedId) ?? null

  const transition = async (order: IOrder, target: OrderStatus) => {
    dispatch(showLoading())
    try {
      const res = await apiClient.post<unknown, IBaseResponse>(
        PathApi.adminOrderStatus(order.id),
        { status: target },
        { skipHandleForbidden: true },
      )
      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      list.reload()
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status !== HttpStatusCode.BadRequest &&
        error.response?.status !== HttpStatusCode.Conflict &&
        error.response?.status !== HttpStatusCode.NotFound
      ) {
        dispatch(
          showDialog({
            title: trans(Lang.common.error),
            description: extractErrorMessage(error),
            type: TypeDialog.ERROR,
          }),
        )
      }
    } finally {
      dispatch(hideLoading())
    }
  }

  const confirmTransition = (order: IOrder, action: IAdminOrderAction) => {
    const targetLabel = trans(STATUS_LABEL[action.target])
    dispatch(
      showDialog({
        type: TypeDialog.CONFIRM,
        description: trans(Lang.admin_orders.confirm_transition, [
          order.id.slice(0, 8),
          targetLabel,
        ]),
        textLeft: trans(action.labelKey),
        textRight: trans(Lang.common.cancel),
        onLeft: () => transition(order, action.target),
      }),
    )
  }

  return {
    guard,
    data: list.data,
    setPage: list.setPage,
    selected,
    openDetail: (order: IOrder) => setSelectedId(order.id),
    closeDetail: () => setSelectedId(null),
    confirmTransition,
  }
}
