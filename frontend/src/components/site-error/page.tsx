/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Stack, Typography } from '@mui/material'
import { ISiteErrorProps, styles } from '.'
import { Button } from '../buttons'
import { pxToRem, trans } from '@/shared/utils'
import { pushScreen } from '@/shared/utils.router'
import { routes, useRouter } from '@/app/routes'
import { useTranslations } from 'next-intl'
import { Lang } from '@/i18n/lang'

import ArrowRight3Icon from '@/components/icons/arrow-right-3'

export default function SiteError({ icon: Icon, ...props }: ISiteErrorProps) {
  const router = useRouter()
  const trans = useTranslations()

  const canBeDoing = [
    trans(Lang.message.MSE00105),
    trans(Lang.message.MSE00106),
    trans(Lang.message.MSE00107),
    trans(Lang.message.MSE00108),
    trans(Lang.message.MSE00109),
  ]

  return (
    <Box sx={styles.layout}>
      <Icon />
      <Typography variant="h1" sx={styles.code}>
        {props.code}
      </Typography>
      <Typography variant="h3" sx={styles.errorTitle}>
        {props.title}
      </Typography>
      <Typography variant="c1" sx={styles.errorDes}>
        {props.description}
      </Typography>
      <Box sx={styles.groupButton}>
        <Button
          size="large"
          sx={styles.button}
          onClick={() => pushScreen(routes.home.path)}
        >
          {trans(Lang.common.return_home)}
        </Button>
        <Button
          size="large"
          type="secondary"
          sx={styles.button}
          onClick={() => router.back()}
        >
          {trans(Lang.common.back_previous_page)}
        </Button>
      </Box>

      <Stack sx={styles.highlightBox} gap={pxToRem(10)} width={'100%'}>
        <Typography variant="h4" sx={styles.f24}>
          {trans(Lang.message.MSE00110)}
        </Typography>
        <Stack gap={pxToRem(15)}>
          {canBeDoing.map((e, i) => (
            <Stack key={i} flexDirection="row" gap={pxToRem(15)}>
              <Stack sx={styles.circle}>
                <ArrowRight3Icon style={styles.circleIC} fillColor="#FFF" />
              </Stack>
              <Typography variant="c2" lineHeight="170%">
                {e}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Box>
  )
}
