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
  containerSx,
}: IGridViewProps<T>) {
  const paged = isPaginate<T>(data)
  const items = paged ? data.data : data

  return (
    <Stack gap={pxToRem(15)} sx={containerSx}>
      {paged && <RecordSummary pageInfo={data} />}

      {items?.length ? (
        <Box sx={(theme) => styles.grid(theme, columns, gap)}>
          {items.map((item, i) => (
            <Fragment key={getKey ? getKey(item, i) : i}>
              {renderItem(item, i)}
            </Fragment>
          ))}
        </Box>
      ) : (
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
