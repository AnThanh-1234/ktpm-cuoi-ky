/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import {
  Box,
  Button,
  LinearProgress,
  Pagination,
  Rating,
  TextField,
  Typography,
} from '@mui/material'
import { useLocale } from 'next-intl'
import { useCallback, useEffect, useState } from 'react'
import { routes } from '@/app/routes'
import { IPaginate } from '@/components/pagination'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi, REDIRECT } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import {
  IMyReview,
  IReview,
  IReviewSummary,
} from '@/shared/interfaces/review.interface'
import { Role } from '@/shared/shared.enum'
import { showSnackBar } from '@/shared/shared.slice'
import { trans } from '@/shared/utils'
import { pushScreen } from '@/shared/utils.router'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'

const PAGE_SIZE = 5

/** Đánh giá & xếp hạng sản phẩm: điểm trung bình, phân bố sao, danh sách phân trang, form cho khách đã mua. */
export function ReviewsSection({ productId }: { productId: string }) {
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const { isLogged, userInfo } = useAppSelector((s) => s.shared)
  const isCustomer = isLogged && userInfo?.role === Role.CUSTOMER
  const isAdmin = isLogged && userInfo?.role === Role.ADMIN

  const [summary, setSummary] = useState<IReviewSummary | null>(null)
  const [list, setList] = useState<IPaginate<IReview> | null>(null)
  const [mine, setMine] = useState<IMyReview | null>(null)
  const [page, setPage] = useState(1)
  const [rating, setRating] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [editing, setEditing] = useState(false)

  const load = useCallback(async () => {
    const [s, l] = await Promise.all([
      apiClient.get<IReviewSummary, IBaseResponse<IReviewSummary>>(
        `${PathApi.productReviews(productId)}/summary`,
        { skipCancel: true },
      ),
      apiClient.get<IPaginate<IReview>, IBaseResponse<IPaginate<IReview>>>(
        PathApi.productReviews(productId),
        {
          params: { page, take: PAGE_SIZE },
          skipCancel: true,
        },
      ),
    ])
    setSummary(s.data)
    setList(l.data)
    if (isCustomer) {
      const m = await apiClient.get<IMyReview, IBaseResponse<IMyReview>>(
        `${PathApi.productReviews(productId)}/mine`,
        { skipCancel: true },
      )
      setMine(m.data)
    } else setMine(null)
  }, [productId, page, isCustomer])

  useEffect(() => {
    void load().catch(() => {})
  }, [load])

  const startEdit = () => {
    setRating(mine?.review?.rating ?? null)
    setComment(mine?.review?.comment ?? '')
    setEditing(true)
  }

  const submit = async () => {
    if (!rating) return
    const body = { rating, comment }
    try {
      if (mine?.review)
        await apiClient.put(`${PathApi.productReviews(productId)}/mine`, body)
      else await apiClient.post(PathApi.productReviews(productId), body)
      dispatch(showSnackBar(trans(Lang.reviews.saved)))
      setEditing(false)
      setRating(null)
      setComment('')
      setPage(1)
      await load()
    } catch {
      // apiClient hiển thị lỗi chung (403 chưa mua, 409, 422).
    }
  }

  const remove = async (r: IReview) => {
    try {
      await apiClient.delete(
        r.isMine
          ? `${PathApi.productReviews(productId)}/mine`
          : PathApi.adminReview(r.id),
      )
      dispatch(showSnackBar(trans(Lang.reviews.deleted)))
      await load()
    } catch {
      // lỗi đã được hiển thị
    }
  }

  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN')
  const total = summary?.count ?? 0

  return (
    <Box sx={{ bgcolor: '#fff', p: 3, mt: 2 }} data-testid="product-reviews">
      <Typography variant="t2" sx={{ mb: 2, display: 'block' }}>
        {trans(Lang.reviews.title)}
      </Typography>

      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ textAlign: 'center', minWidth: 120 }}>
          <Typography variant="h4" data-testid="review-average">
            {summary?.average ?? 0}
          </Typography>
          <Rating value={summary?.average ?? 0} precision={0.1} readOnly />
          <Typography
            variant="c3"
            data-testid="review-count"
            sx={{ display: 'block' }}
          >
            {trans(Lang.reviews.count, [total])}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          {[5, 4, 3, 2, 1].map((star) => {
            const c = summary?.distribution?.[star - 1] ?? 0
            return (
              <Box
                key={star}
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <Typography variant="c3" sx={{ width: 56 }}>
                  {trans(Lang.reviews.stars, [star])}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={total ? (c / total) * 100 : 0}
                  sx={{ flex: 1, height: 8 }}
                />
                <Typography variant="c3" sx={{ width: 24 }}>
                  {c}
                </Typography>
              </Box>
            )
          })}
        </Box>
      </Box>

      {!isLogged && (
        <Button
          size="small"
          onClick={() =>
            pushScreen(
              `${routes.login.path}?${REDIRECT}=${encodeURIComponent(`/products/${productId}`)}`,
            )
          }
        >
          {trans(Lang.reviews.login)}
        </Button>
      )}
      {isCustomer && mine && !mine.canReview && !mine.review && (
        <Typography variant="c3" data-testid="review-cannot">
          {trans(Lang.reviews.cannot)}
        </Typography>
      )}
      {isCustomer && mine && (mine.canReview || editing) && (
        <Box
          sx={{ display: 'grid', gap: 1, maxWidth: 520, mb: 2 }}
          data-testid="review-form"
        >
          <Typography variant="c2">
            {trans(Lang.reviews.your_rating)}
          </Typography>
          <Rating
            value={rating}
            onChange={(_, v) => setRating(v)}
            data-testid="review-rating-input"
          />
          <TextField
            multiline
            minRows={2}
            placeholder={trans(Lang.reviews.comment_ph)}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            slotProps={{
              htmlInput: {
                maxLength: 1000,
                'data-testid': 'review-comment-input',
              },
            }}
          />
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="contained"
              disabled={!rating}
              onClick={() => void submit()}
              data-testid="review-submit"
            >
              {trans(mine.review ? Lang.reviews.update : Lang.reviews.submit)}
            </Button>
          </Box>
        </Box>
      )}

      {list && list.data.length === 0 && (
        <Typography variant="c2">{trans(Lang.reviews.none)}</Typography>
      )}
      {list?.data.map((r) => (
        <Box
          key={r.id}
          sx={{ borderTop: '1px solid #eee', py: 1.5 }}
          data-testid="review-item"
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="c2" sx={{ fontWeight: 600 }}>
              {r.customerName}
            </Typography>
            {r.isMine && (
              <Typography variant="c4">({trans(Lang.reviews.mine)})</Typography>
            )}
            <Rating value={r.rating} size="small" readOnly />
            <Typography variant="c4">{fmt(r.createdAt)}</Typography>
          </Box>
          {r.comment && <Typography variant="c2">{r.comment}</Typography>}
          {(r.isMine || isAdmin) && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              {r.isMine && (
                <Button
                  size="small"
                  onClick={startEdit}
                  data-testid="review-edit"
                >
                  {trans(Lang.reviews.edit)}
                </Button>
              )}
              <Button
                size="small"
                color="error"
                onClick={() => void remove(r)}
                data-testid="review-delete"
              >
                {trans(
                  r.isMine ? Lang.reviews.delete : Lang.reviews.admin_remove,
                )}
              </Button>
            </Box>
          )}
        </Box>
      ))}
      {list && list.totalPage > 1 && (
        <Pagination
          count={list.totalPage}
          page={page}
          onChange={(_, p) => setPage(p)}
          sx={{ mt: 1 }}
        />
      )}
    </Box>
  )
}
