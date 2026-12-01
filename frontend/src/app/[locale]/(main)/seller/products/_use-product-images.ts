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

export function useProductImages(
  imageUrls: string[],
  setForm: Dispatch<SetStateAction<IProductFormState>>,
  setErrors: Dispatch<SetStateAction<ProductFormErrors>>,
) {
  const [uploading, setUploading] = useState(false)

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
      // apiClient shows the shared error dialog.
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((u) => u !== url),
    }))
    setErrors((prev) => ({ ...prev, imageUrls: '' }))
  }

  const setPrimaryImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: [url, ...prev.imageUrls.filter((u) => u !== url)],
    }))
  }

  return { uploading, uploadImages, removeImage, setPrimaryImage }
}
