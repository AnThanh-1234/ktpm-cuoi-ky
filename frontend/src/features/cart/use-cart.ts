'use client'

import { useRef, useState } from 'react'
import useSWR from 'swr'
import { useTranslations } from 'next-intl'
import { parseApiError } from '@/shared/error-handler'
import { cartApi, type Cart } from './cart-api'

export function useCart(customerId: string | undefined) {
  const t = useTranslations('cart')
  const query = useSWR(customerId ? ['/cart', customerId] : null, cartApi.get)
  const [busy, setBusy] = useState(false)
  const [mutationError, setMutationError] = useState<unknown>()
  const inFlight = useRef(false)

  async function change(action: () => Promise<Cart>) {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setMutationError(undefined)
    try {
      await query.mutate(action, { revalidate: false })
    } catch (error) {
      setMutationError(error)
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  const error = mutationError ?? query.error
  const parsed = error ? parseApiError(error) : null
  return {
    cart: query.data,
    loading: query.isLoading,
    busy,
    error: parsed?.code === 'MSE10001' ? t('out_of_stock') : parsed?.message,
    retry: () => {
      setMutationError(undefined)
      void query.mutate().catch(() => undefined)
    },
    update: (id: string, quantity: number) =>
      change(() => cartApi.update(id, { quantity })),
    remove: (id: string) => change(() => cartApi.remove(id)),
  }
}
