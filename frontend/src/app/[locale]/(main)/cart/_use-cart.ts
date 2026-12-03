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
import type { ICart, ICartItem } from '@/shared/interfaces/cart.interface'
import { trans } from '@/shared/utils'

const REQUEST_CONFIG = {
  skipCancel: true,
  skipHandleBadRequest: true,
  skipHandleNotFound: true,
  skipHandleServerError: true,
  skipHandleTimeout: true,
  skipHandleBadGateway: true,
}

export const itemKey = (item: ICartItem) =>
  `${item.productId}:${item.variantId ?? ''}`
export const cartSignature = (items: ICartItem[]) =>
  JSON.stringify(
    items
      .map((item) =>
        JSON.stringify([
          itemKey(item),
          item.quantity,
          item.unitPrice,
          item.isAvailable,
        ]),
      )
      .sort(),
  )

function normalizeCart(data?: ICart | null): ICart {
  const isNumber = (value: unknown) =>
    (typeof value === 'number' ||
      (typeof value === 'string' && !!value.trim())) &&
    Number.isFinite(Number(value))
  if (
    !data ||
    typeof data.customerId !== 'string' ||
    !Array.isArray(data.items) ||
    !isNumber(data.totalQuantity) ||
    !isNumber(data.subtotal) ||
    data.items.some(
      (item) =>
        !item ||
        typeof item.productId !== 'string' ||
        typeof item.name !== 'string' ||
        !isNumber(item.unitPrice) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        typeof item.isAvailable !== 'boolean',
    )
  ) {
    throw new Error('Invalid Cart API response')
  }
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
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [errorObj, setErrorObj] = useState<unknown>(undefined)
  const inFlight = useRef(false)
  const latest = useRef<ICart | undefined>(undefined)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  const load = useCallback(async () => {
    if (!customerId || inFlight.current) return
    inFlight.current = true
    setLoading(true)
    setErrorObj(undefined)
    try {
      const res = await apiClient.get<ICart, IBaseResponse<ICart>>(
        PathApi.cart,
        REQUEST_CONFIG,
      )
      const next = normalizeCart(res?.data)
      if (next.customerId !== customerId)
        throw new Error('Unexpected cart owner')
      if (
        latest.current &&
        cartSignature(latest.current.items) !== cartSignature(next.items)
      )
        setNeedsConfirmation(true)
      latest.current = next
      setCart(next)
      return next
    } catch (err) {
      setErrorObj(err)
    } finally {
      inFlight.current = false
      setLoading(false)
    }
  }, [customerId])

  useEffect(() => {
    void load()
    const refresh = () => void load()
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [load])

  const mutate = useCallback(
    async (key: string, action: () => Promise<IBaseResponse<ICart>>) => {
      if (inFlight.current) return
      inFlight.current = true
      setBusy(true)
      setErrorObj(undefined)
      try {
        const res = await action()
        const next = normalizeCart(res?.data)
        if (next.customerId !== customerId)
          throw new Error('Unexpected cart owner')
        const otherItems = (cart: ICart) =>
          cart.items.filter((item) => itemKey(item) !== key)
        if (
          latest.current &&
          cartSignature(otherItems(latest.current)) !==
            cartSignature(otherItems(next))
        )
          setNeedsConfirmation(true)
        latest.current = next
        setCart(next)
      } catch (err) {
        setErrorObj(err)
      } finally {
        inFlight.current = false
        setBusy(false)
      }
    },
    [customerId],
  )

  const update = useCallback(
    (productId: string, quantity: number, variantId?: string | null) =>
      mutate(`${productId}:${variantId ?? ''}`, () =>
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
      mutate(`${productId}:${variantId ?? ''}`, () =>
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
      : errorObj
        ? parsed?.message || trans(Lang.cart.load_error)
        : undefined

  return {
    cart,
    loading,
    busy,
    error,
    refresh: load,
    needsConfirmation,
    confirm: () => setNeedsConfirmation(false),
    update,
    remove,
  }
}
