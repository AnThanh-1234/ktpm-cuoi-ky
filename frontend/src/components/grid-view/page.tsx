/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Stack } from '@mui/material'
import { Fragment } from 'react'
import Empty from '../empty'
import { Pagination, RecordSummary } from '../pagination'
import { pxToRem, isPaginate } from '@/shared/utils'
import { IGridViewProps, styles } from '.'

/**
 * Responsive grid of cards with the same paging chrome as <DataTable/>
 * (record summary above, pagination below). Pass the BE page (`IPaginate<T>`) as `data`
 * and `onPageChange`; or a plain array for a simple, unpaged grid.
 */
export default function GridView<T>({
  data,
  renderItem,
  getKey,
  columns,
  gap,
  onPageChange,
  emptyMessage,
  loading = false,
  skeletonCount = 10,
  renderSkeleton,
  containerSx,
}: IGridViewProps<T>) {
  const paged = isPaginate<T>(data)
  const items = paged ? data.data : data
  const showInitialSkeleton = loading && !data && Boolean(renderSkeleton)

  return (
    <Stack gap={pxToRem(15)} sx={containerSx}>
      {paged && <RecordSummary pageInfo={data} />}

      {showInitialSkeleton && renderSkeleton ? (
        <Box sx={(theme) => styles.grid(theme, columns, gap)}>
          {Array.from({ length: skeletonCount }, (_, i) => (
            <Fragment key={`skeleton-${i}`}>{renderSkeleton(i)}</Fragment>
          ))}
        </Box>
      ) : items?.length ? (
        <Box
          sx={[
            (theme) => styles.grid(theme, columns, gap),
            loading && {
              opacity: 0.6,
              transition: 'opacity 150ms ease',
            },
          ]}
        >
          {items.map((item, i) => (
            <Fragment key={getKey ? getKey(item, i) : i}>
              {renderItem(item, i)}
            </Fragment>
          ))}
        </Box>
      ) : loading ? null : (
        <Empty message={emptyMessage} />
      )}

      {paged && data.totalPage > 1 && (
        <Pagination
          page={data.page}
          pageInfo={data}
          onChange={(_, page) => onPageChange?.(page)}
        />
      )}
    </Stack>
  )
}
