/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useRef } from 'react'
import { Box, Typography } from '@mui/material'
import { Button } from '@/components/buttons'
import { Lang } from '@/i18n/lang'
import { resolveMediaUrl } from '@/shared/environment'
import { trans } from '@/shared/utils'
import { styles } from './_styles'
import { MAX_IMAGES } from './_use-product-images'

interface ProductImagesFieldProps {
  productName: string
  imageUrls: string[]
  uploading: boolean
  error?: string
  onUpload: (files: FileList | null) => Promise<void>
  onRemove: (url: string) => void
  onSetPrimary: (url: string) => void
}

export function ProductImagesField({
  productName,
  imageUrls,
  uploading,
  error,
  onUpload,
  onRemove,
  onSetPrimary,
}: ProductImagesFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  return (
    <Box sx={styles.uploadSection}>
      <Typography variant="c2">
        {trans(Lang.seller_products.f_images)}
      </Typography>
      <Box sx={styles.uploadRow}>
        <input
          ref={fileInputRef}
          type="file"
          name="images"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            void onUpload(e.target.files)
            e.target.value = ''
          }}
        />
        <Button
          size="small"
          type="secondary"
          disabled={uploading || imageUrls.length >= MAX_IMAGES}
          onClick={() => fileInputRef.current?.click()}
        >
          {trans(
            uploading
              ? Lang.seller_products.uploading
              : Lang.seller_products.upload_images,
          )}
        </Button>
        <Typography variant="c4" sx={styles.uploadHint}>
          {trans(Lang.seller_products.upload_hint)}
        </Typography>
      </Box>
      {error && (
        <Typography variant="c4" sx={styles.uploadError}>
          {error}
        </Typography>
      )}
      {imageUrls.length > 0 && (
        <Box sx={styles.previewGrid} data-testid="product-image-previews">
          {imageUrls.map((url, idx) => (
            <Box
              key={url}
              sx={[styles.previewItem, idx === 0 && styles.previewItemPrimary]}
              title={
                idx === 0
                  ? trans(Lang.seller_products.primary_badge)
                  : trans(Lang.seller_products.set_primary)
              }
              onClick={() => onSetPrimary(url)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveMediaUrl(url) ?? url}
                alt={`${productName || 'product'}-${idx + 1}`}
              />
              {idx === 0 && (
                <Box sx={styles.primaryTag}>
                  {trans(Lang.seller_products.primary_badge)}
                </Box>
              )}
              <Box
                component="button"
                type="button"
                aria-label={trans(Lang.seller_products.remove_image)}
                sx={styles.removeImageBtn}
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove(url)
                }}
              >
                ×
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
