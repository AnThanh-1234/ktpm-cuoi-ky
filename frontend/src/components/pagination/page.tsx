/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, PaginationItem, Pagination as PaginationMUI } from '@mui/material'
import { IPaginateProps, styles } from '.'
import ArrowIcon from '@/components/icons/play-arrow'

export default function Pagination(props: IPaginateProps) {
  if (!props.pageInfo || props.pageInfo?.totalPage <= 1) {
    return <Box />
  }
  return (
    <PaginationMUI
      page={props.page}
      onChange={props.onChange}
      count={props.pageInfo?.totalPage}
      variant="outlined"
      shape="rounded"
      sx={styles.pagination}
      renderItem={(item) => (
        <PaginationItem
          slots={{
            previous: ArrowIcon,
            next: ArrowIcon,
          }}
          slotProps={{
            next: {
              style: styles.previousArrow,
            },
          }}
          {...item}
        />
      )}
    />
  )
}
