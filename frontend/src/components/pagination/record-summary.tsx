/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { IPaginateProps } from '.'
import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'

export function RecordSummary(props: IPaginateProps) {
  if (!props.pageInfo) {
    return <Box />
  }

  const { page, take, totalItem } = props.pageInfo
  const startRecord = totalItem ? (page - 1) * take + 1 : 0
  const endRecord = Math.min(page * take, totalItem)

  const recordLabel =
    totalItem !== 1 ? trans(Lang.common.records) : trans(Lang.common.record)
  if (endRecord < startRecord) return <Box />
  return (
    <Typography variant="c1">
      {`${startRecord}-${endRecord} ${recordLabel} (${trans(
        Lang.common.total,
      )} ${totalItem} ${recordLabel})`}
    </Typography>
  )
}
