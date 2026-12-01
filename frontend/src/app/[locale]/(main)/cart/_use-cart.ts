/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { notifyCartUpdated } from '@/components/header'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { parseApiError } from '@/shared/error-handler'
import type { IBaseResponse } from '@/shared/interfaces/api.interface'
import type { ICart } from '@/shared/interfaces/cart.interface'
import { trans } from '@/shared/utils'

const REQUEST_CONFIG = {
  skipCancel: true,
  skipHandleBadRequest: true,
  skipHandleNotFound: true,
  skipHandleServerError: true,
  skipHandleTimeout: true,
  skipHandleBadGateway: true,
}

function normalizeCart(data?: ICart | null): ICart | undefined {
  if (!data) return undefined
  return {
    ...data,
    items: (data.items ?? []).map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      variantId: item.variantId ?? null,
      variantLabel: item.variantLabel ?? null,
      isAvailable: item.isAvailable === true,
    })),
    totalQuantity: Number(data.totalQuantity ?? 0),
    subtotal: Number(data.subtotal ?? 0),
  }
}

export function useCart(customerId: string | undefined) {
  const [cart, setCart] = useState<ICart | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errorObj, setErrorObj] = useState<unknown>(undefined)
  const inFlight = useRef(false)

  const load = useCallback(async () => {
    if (!customerId) {
      setCart(undefined)
      return
    }
    setLoading(true)
    setErrorObj(undefined)
    try {
      const res = await apiClient.get<ICart, IBaseResponse<ICart>>(
        PathApi.cart,
        REQUEST_CONFIG,
      )
      setCart(normalizeCart(res?.data))
    } catch (err) {
      setErrorObj(err)
    } finally {
      setLoading(false)
    }
  }, [customerId])

  useEffect(() => {
    void load()
  }, [load])

  const mutate = useCallback(
    async (action: () => Promise<IBaseResponse<ICart>>) => {
      if (inFlight.current) return
      inFlight.current = true
      setBusy(true)
      setErrorObj(undefined)
      try {
        const res = await action()
        setCart(normalizeCart(res?.data))
        notifyCartUpdated()
      } catch (err) {
        setErrorObj(err)
      } finally {
        inFlight.current = false
        setBusy(false)
      }
    },
    [],
  )

  const update = useCallback(
    (productId: string, quantity: number, variantId?: string | null) =>
      mutate(() =>
        apiClient.put<ICart, IBaseResponse<ICart>>(
          PathApi.cartItem(productId, variantId),
          { quantity },
          REQUEST_CONFIG,
        ),
      ),
    [mutate],
  )

  const remove = useCallback(
    (productId: string, variantId?: string | null) =>
      mutate(() =>
        apiClient.delete<ICart, IBaseResponse<ICart>>(
          PathApi.cartItem(productId, variantId),
          REQUEST_CONFIG,
        ),
      ),
    [mutate],
  )

  const parsed = errorObj ? parseApiError(errorObj) : null
  const error =
    parsed?.code === 'MSE10001'
      ? trans(Lang.cart.out_of_stock)
      : parsed?.message

  return {
    cart,
    loading,
    busy,
    error,
    retry: () => void load(),
    update,
    remove,
  }
}
