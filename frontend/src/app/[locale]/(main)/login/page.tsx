/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Input } from '@/components/input'
import { Button } from '@/components/buttons'
import { Card, Typography } from '@mui/material'
import { routes } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import { styles, useLogin } from '.'
import TextLink from '@/components/text-link/page'
import Box from '@mui/material/Box'
import { pushScreen } from '@/shared/utils.router'

export default function Login() {
  const login = useLogin()
  const state = login.state

  return (
    <PageLayout>
      <Box sx={styles.container}>
        <Card sx={styles.loginCard}>
          <Box sx={styles.cardContainer}>
            <Box sx={styles.headerCard}>
              <Typography variant="s4" sx={styles.title}>
                {trans(Lang.login.name)}
              </Typography>
            </Box>

            <Box component="form" sx={styles.form}>
              <Input
                label={trans(Lang.login.email)}
                name="email"
                maxLength={255}
                value={state.email}
                showMsgError={!state.errorUserNameAndPassword}
                msgError={state.errorEmail || state.errorUserNameAndPassword}
                onChange={login.setEmail}
                onBlur={() => login.validEmail()}
              />
              <Input
                label={trans(Lang.login.password)}
                type="password"
                name="password"
                value={state.password}
                msgError={state.errorPassword || state.errorUserNameAndPassword}
                onChange={login.setPassword}
                onBlur={() => login.validPassword()}
              />
            </Box>
          </Box>

          <Box sx={styles.footerCard}>
            <Button
              disabled={!state.enableButton}
              onClick={login.submitLogin}
              size="large"
              sx={styles.loginButton}
            >
              {trans(Lang.login.name)}
            </Button>
            <Box sx={styles.footerMessages}>
              <Typography variant="c4">
                {trans(Lang.login.no_account_yet)}{' '}
              </Typography>
              <Typography variant="c4">
                <TextLink
                  type="secondary"
                  variant="c4"
                  onClick={() => pushScreen(routes.register.path)}
                  label={trans(Lang.login.register_here)}
                />
              </Typography>
            </Box>
          </Box>
        </Card>
      </Box>
    </PageLayout>
  )
}
