/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'

export default function Home() {
  return (
    <PageLayout
      title={trans(Lang.home.title)}
      subTitle={trans(Lang.home.subtitle)}
    >
      <Box sx={{ py: 4 }}>
        <Typography variant="t2">{trans(Lang.home.coming_soon)}</Typography>
      </Box>
    </PageLayout>
  )
}
