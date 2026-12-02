/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { IPaginate } from '@/components/pagination'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IProduct } from '@/shared/interfaces/product.interface'

export function useProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<IProduct | null>(null)
  const [shopProducts, setShopProducts] = useState<IProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    setNotFound(false)
    setShopProducts([])

    apiClient
      .get<IProduct, IBaseResponse<IProduct>>(PathApi.product(id), {
        // A missing/hidden product is shown inline instead of the global 404 page.
        skipHandleNotFound: true,
      })
      .then((res) => {
        if (!active) return
        const loaded = res?.data ?? null
        setProduct(loaded)

        if (loaded?.sellerId) {
          apiClient
            .get<IPaginate<IProduct>, IBaseResponse<IPaginate<IProduct>>>(
              PathApi.products,
              {
                params: { sellerId: loaded.sellerId, page: 1, take: 5 },
                skipCancel: true,
              },
            )
            .then((shopRes) => {
              if (!active) return
              const items = (shopRes?.data?.data ?? [])
                .filter((p) => p.id !== loaded.id)
                .slice(0, 4)
              setShopProducts(items)
            })
            .catch(() => {
              // Best-effort sidebar list; ignore failure.
            })
        }
      })
      .catch((e) => {
        if (active && axios.isAxiosError(e) && e.response?.status === 404) {
          setNotFound(true)
        }
      })
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [id])

  return { product, shopProducts, loading, notFound }
}
