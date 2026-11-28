/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { styles } from './index'
import { Box, Card, Typography } from '@mui/material'
import { Lang } from '@/i18n/lang'
import { useTranslations } from 'next-intl'

export default function Developing() {
  const trans = useTranslations()

  return (
    <Box sx={styles.container}>
      <Card sx={styles.card}>
        <Typography sx={styles.icon}>🛠️</Typography>
        <Typography sx={styles.title}>
          {trans(Lang.developing.inprogress)}
        </Typography>
        <Typography sx={styles.text}>
          {trans(Lang.developing.description)}
        </Typography>
      </Card>
    </Box>
  )
}
