/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { routes } from '@/app/routes'
import { Button } from '@/components/buttons'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { IProfileSectionContext, IProfileSectionStrategy } from './_interface'
import { styles } from './_styles'

function AccountProfileSection({ user }: IProfileSectionContext) {
  const languageLabel =
    user.language === 'en'
      ? trans(Lang.common.lang.en)
      : trans(Lang.common.lang.vi)

  return (
    <Box>
      <Box sx={styles.infoGrid}>
        <Typography sx={styles.infoLabel}>
          {trans(Lang.profile.field_name)}
        </Typography>
        <Typography sx={styles.infoValue}>{user.name}</Typography>

        <Typography sx={styles.infoLabel}>
          {trans(Lang.profile.field_email)}
        </Typography>
        <Typography sx={styles.infoValue}>{user.email}</Typography>

        <Typography sx={styles.infoLabel}>
          {trans(Lang.profile.field_role)}
        </Typography>
        <Box>
          <Box component="span" sx={styles.roleChip}>
            {trans(Lang.admin_users.role_customer)}
          </Box>
        </Box>

        <Typography sx={styles.infoLabel}>
          {trans(Lang.profile.field_language)}
        </Typography>
        <Typography sx={styles.infoValue}>{languageLabel}</Typography>
      </Box>

      <Box sx={styles.placeholderBox}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography sx={styles.placeholderTitle}>
            {trans(Lang.profile.account_upcoming_title)}
          </Typography>
          <Box component="span" sx={styles.readyBadge}>
            {trans(Lang.profile.module_ready_badge)}
          </Box>
        </Box>
        <Typography sx={styles.placeholderDesc}>
          {trans(Lang.profile.account_upcoming_desc)}
        </Typography>
      </Box>
    </Box>
  )
}

function AddressSettingsSection({ onNavigate }: IProfileSectionContext) {
  return (
    <Box sx={styles.placeholderBox}>
      <Box
        sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
      >
        <Typography sx={styles.placeholderTitle}>
          {trans(Lang.profile.address_empty_title)}
        </Typography>
        <Box component="span" sx={styles.readyBadge}>
          {trans(Lang.profile.module_ready_badge)}
        </Box>
      </Box>
      <Typography sx={styles.placeholderDesc}>
        {trans(Lang.profile.address_empty_desc)}
      </Typography>
      <Box sx={styles.placeholderActions}>
        <Button size="small" disabled>
          {trans(Lang.profile.address_add_btn)}
        </Button>
        <Button
          type="secondary"
          size="small"
          onClick={() => onNavigate(routes.checkout.path)}
        >
          {trans(Lang.profile.address_go_checkout)}
        </Button>
      </Box>
    </Box>
  )
}

function PaymentSettingsSection() {
  return (
    <Box>
      <Typography sx={styles.sectionSubTitle}>
        {trans(Lang.profile.payment_supported)}
      </Typography>

      <Box sx={styles.paymentGrid}>
        <Box sx={styles.paymentCard}>
          <Typography sx={styles.paymentCardTitle}>
            {trans(Lang.checkout.cod)}
          </Typography>
          <Typography sx={styles.paymentCardDesc}>
            {trans(Lang.profile.payment_cod_desc)}
          </Typography>
        </Box>

        <Box sx={styles.paymentCard}>
          <Typography sx={styles.paymentCardTitle}>
            {trans(Lang.checkout.momo)}
          </Typography>
          <Typography sx={styles.paymentCardDesc}>
            {trans(Lang.profile.payment_momo_desc)}
          </Typography>
        </Box>
      </Box>

      <Box sx={styles.placeholderBox}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography sx={styles.placeholderTitle}>
            {trans(Lang.profile.payment_upcoming_title)}
          </Typography>
          <Box component="span" sx={styles.readyBadge}>
            {trans(Lang.profile.module_ready_badge)}
          </Box>
        </Box>
        <Typography sx={styles.placeholderDesc}>
          {trans(Lang.profile.payment_upcoming_desc)}
        </Typography>
      </Box>
    </Box>
  )
}

/**
 * Registry of Customer Profile sections (Strategy + OCP).
 */
export const PROFILE_SECTION_REGISTRY: readonly IProfileSectionStrategy[] = [
  {
    key: 'account',
    menuLabelKey: Lang.profile.menu_account,
    titleKey: Lang.profile.account_title,
    descriptionKey: Lang.profile.account_desc,
    render: (ctx) => <AccountProfileSection {...ctx} />,
  },
  {
    key: 'address',
    menuLabelKey: Lang.profile.menu_address,
    titleKey: Lang.profile.address_title,
    descriptionKey: Lang.profile.address_desc,
    render: (ctx) => <AddressSettingsSection {...ctx} />,
  },
  {
    key: 'payment',
    menuLabelKey: Lang.profile.menu_payment,
    titleKey: Lang.profile.payment_title,
    descriptionKey: Lang.profile.payment_desc,
    render: () => <PaymentSettingsSection />,
  },
] as const
