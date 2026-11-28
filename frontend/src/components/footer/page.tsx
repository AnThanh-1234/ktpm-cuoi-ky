/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { styles } from '.'

export default function Footer() {
  return (
    <Box component="footer" sx={styles.footer}>
      <Typography variant="c4">
        {trans(Lang.footer.copyright, [new Date().getFullYear()])}
      </Typography>
    </Box>
  )
}
