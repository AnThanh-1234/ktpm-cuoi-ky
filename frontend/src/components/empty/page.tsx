/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { styles } from './index'
import EmptyFileIcon from '@/components/icons/empty-file'
import { IEmptyProps } from '.'
import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'

export default function Empty(props: IEmptyProps) {
  return (
    <Box sx={styles.container}>
      <EmptyFileIcon
        width={props.fontSize || 120}
        height={props.fontSize || 120}
      />
      <Typography variant={props.variant || 't1'}>
        {props.message || trans(Lang.common.no_data)}
      </Typography>
    </Box>
  )
}
