/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
export interface IReview {
  id: string
  productId: string
  customerName: string
  rating: number
  comment: string | null
  createdAt: string
  isMine: boolean
}

export interface IReviewSummary {
  average: number
  count: number
  /** Số đánh giá theo 1..5 sao (index 0 = 1 sao). */
  distribution: number[]
}

export interface IMyReview {
  canReview: boolean
  review: IReview | null
}
