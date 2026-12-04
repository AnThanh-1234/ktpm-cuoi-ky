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

/**
 * Hook tải dữ liệu trang Chi tiết sản phẩm (`/products/[id]`):
 * - Gọi `GET /products/{id}` (bỏ qua interceptor 404 toàn cục để hiển thị trạng thái "không tìm thấy" ngay trong trang).
 * - Sau khi có `sellerId`, tải thêm tối đa 4 sản phẩm gợi ý khác cùng shop (best-effort, lỗi không ảnh hưởng trang chính).
 */
export function useProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<IProduct | null>(null)
  const [shopProducts, setShopProducts] = useState<IProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    // Cờ active tránh setState sau khi người dùng chuyển trang hoặc id thay đổi.
    let active = true
    setLoading(true)
    setNotFound(false)
    setShopProducts([])

    apiClient
      .get<IProduct, IBaseResponse<IProduct>>(PathApi.product(id), {
        // Sản phẩm không tồn tại hoặc đang bị Admin ẩn: hiện thông báo ngay tại chỗ thay vì đá sang trang 404 toàn cục.
        skipHandleNotFound: true,
      })
      .then((res) => {
        if (!active) return
        const loaded = res?.data ?? null
        setProduct(loaded)

        if (loaded?.sellerId) {
          // Lấy 5 sản phẩm của cùng shop rồi lọc bỏ chính sản phẩm đang xem để còn tối đa 4 sản phẩm gợi ý.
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
              // Danh sách gợi ý chỉ mang tính bổ trợ; bỏ qua nếu tải thất bại.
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
