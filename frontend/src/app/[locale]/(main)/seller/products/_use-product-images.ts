/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { MAX_FILE_SIZE, PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { trans } from '@/shared/utils'
import { IProductFormState, ProductFormErrors } from './_interface'

export const MAX_IMAGES = 10

/**
 * Sub-hook quản lý album ảnh sản phẩm trong form của Seller (tách theo nguyên tắc SRP):
 * - Kiểm tra giới hạn tối đa 10 ảnh, định dạng `image/*` và dung lượng <= 5MB trước khi gửi multipart.
 * - Upload lên `POST /seller/products/images`, hỗ trợ xóa ảnh khỏi album và đặt ảnh bìa chính.
 */
export function useProductImages(
  imageUrls: string[],
  setForm: Dispatch<SetStateAction<IProductFormState>>,
  setErrors: Dispatch<SetStateAction<ProductFormErrors>>,
) {
  const [uploading, setUploading] = useState(false)

  /** Upload một hoặc nhiều file ảnh mới lên server và nối URL trả về vào cuối danh sách ảnh. */
  const uploadImages = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList)
    if (imageUrls.length + files.length > MAX_IMAGES) {
      setErrors((prev) => ({
        ...prev,
        imageUrls: trans(Lang.seller_products.max_images_error),
      }))
      return
    }
    const invalid = files.some(
      (f) =>
        !f.type.startsWith('image/') || f.size <= 0 || f.size > MAX_FILE_SIZE,
    )
    if (invalid) {
      setErrors((prev) => ({
        ...prev,
        imageUrls: trans(Lang.seller_products.invalid_image_error),
      }))
      return
    }

    const body = new FormData()
    files.forEach((f) => body.append('files', f))

    setUploading(true)
    setErrors((prev) => ({ ...prev, imageUrls: '' }))
    try {
      const res = await apiClient.post<
        unknown,
        IBaseResponse<{ urls: string[] }>
      >(PathApi.sellerProductImages, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const urls = res?.data?.urls ?? []
      if (urls.length > 0) {
        setForm((prev) => ({
          ...prev,
          imageUrls: [...prev.imageUrls, ...urls].slice(0, MAX_IMAGES),
        }))
      }
    } catch {
      // apiClient tự hiển thị hộp thoại lỗi dùng chung.
    } finally {
      setUploading(false)
    }
  }

  /** Gỡ 1 URL ảnh khỏi danh sách (khi bấm Lưu sản phẩm, BE sẽ tự dọn file cục bộ mồ côi tương ứng). */
  const removeImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((u) => u !== url),
    }))
    setErrors((prev) => ({ ...prev, imageUrls: '' }))
  }

  /** Đưa ảnh được chọn lên vị trí đầu tiên để làm ảnh đại diện chính (`imageUrl`). */
  const setPrimaryImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: [url, ...prev.imageUrls.filter((u) => u !== url)],
    }))
  }

  return { uploading, uploadImages, removeImage, setPrimaryImage }
}
