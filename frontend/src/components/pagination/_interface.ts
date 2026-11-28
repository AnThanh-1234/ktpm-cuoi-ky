/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
export interface IPaginate<T = any> {
  page: number
  take: number
  /** Number of rows on the current page */
  pageRows?: number
  totalItem: number
  totalPage: number
  hasPreviousPage: boolean
  hasNextPage: boolean
  data: T[]
}

export interface ISearchPaginate {
  page: number
  // take: number default 20
}

export interface IPaginateProps {
  pageInfo: IPaginate<any> | null
  page?: number
  onChange?: (event: React.ChangeEvent<unknown>, page: number) => void
}
