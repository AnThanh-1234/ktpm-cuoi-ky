/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Input } from '@/components/input'
import { Button } from '@/components/buttons'
import { Card, Typography } from '@mui/material'
import Box from '@mui/material/Box'
import { routes } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import TextLink from '@/components/text-link/page'
import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import { pushScreen } from '@/shared/utils.router'
import { styles, useRegister } from '.'

export default function Register() {
  const register = useRegister()
  const state = register.state

  return (
    <PageLayout>
      <Box sx={styles.container}>
        <Card sx={styles.loginCard}>
          <Box sx={styles.cardContainer}>
            <Box sx={styles.headerCard}>
              <Typography variant="s4" sx={styles.title}>
                {trans(Lang.register.name)}
              </Typography>
            </Box>

            <Box component="form" sx={styles.form}>
              <Input
                label={trans(Lang.register.full_name)}
                name="name"
                maxLength={100}
                value={state.name}
                msgError={state.errorName}
                onChange={(v) => register.setField('name', v)}
                onBlur={() => register.validate('name')}
              />
              <Input
                label={trans(Lang.register.email)}
                name="email"
                maxLength={255}
                value={state.email}
                msgError={state.errorEmail}
                onChange={(v) => register.setField('email', v)}
                onBlur={() => register.validate('email')}
              />
              <Input
                label={trans(Lang.register.password)}
                type="password"
                name="password"
                value={state.password}
                msgError={state.errorPassword}
                onChange={(v) => register.setField('password', v)}
                onBlur={() => register.validate('password')}
              />
              <Input
                label={trans(Lang.register.confirm_password)}
                type="password"
                name="confirmPassword"
                value={state.confirmPassword}
                msgError={state.errorConfirmPassword}
                onChange={(v) => register.setField('confirmPassword', v)}
                onBlur={() => register.validate('confirmPassword')}
              />
            </Box>
          </Box>

          <Box sx={styles.footerCard}>
            <Button
              disabled={!register.enableButton}
              onClick={register.submitRegister}
              size="large"
              sx={styles.submitButton}
            >
              {trans(Lang.register.name)}
            </Button>
            <Box sx={styles.footerMessages}>
              <Typography variant="c4">
                {trans(Lang.register.have_account)}{' '}
              </Typography>
              <Typography variant="c4">
                <TextLink
                  type="secondary"
                  variant="c4"
                  onClick={() => pushScreen(routes.login.path)}
                  label={trans(Lang.register.login_here)}
                />
              </Typography>
            </Box>
          </Box>
        </Card>
      </Box>
    </PageLayout>
  )
}
