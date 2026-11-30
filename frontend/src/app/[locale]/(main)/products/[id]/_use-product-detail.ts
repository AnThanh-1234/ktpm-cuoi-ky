/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IProduct } from '@/shared/interfaces/product.interface'

export function useProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<IProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    apiClient
      .get<IProduct, IBaseResponse<IProduct>>(PathApi.product(id), {
        // A missing/hidden product is shown inline instead of the global 404 page.
        skipHandleNotFound: true,
      })
      .then((res) => active && setProduct(res?.data ?? null))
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

  return { product, loading, notFound }
}
