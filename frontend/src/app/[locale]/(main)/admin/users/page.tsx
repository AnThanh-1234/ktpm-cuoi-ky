/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import {
  Box,
  Card,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { Button } from '@/components/buttons'
import GridView from '@/components/grid-view'
import { Input } from '@/components/input'
import { PageLayout } from '@/components/page-layout'
import { Select } from '@/components/select'
import DataTable, { IColumn } from '@/components/table'
import { Lang } from '@/i18n/lang'
import { formatDateTime, trans } from '@/shared/utils'
import { Role } from '@/shared/shared.enum'
import { IAdminUser, ROLE_OPTIONS, styles, useUserAdmin } from '.'

const ROLE_LABEL: Record<string, string> = {
  [Role.CUSTOMER]: Lang.admin_users.role_customer,
  [Role.SELLER]: Lang.admin_users.role_seller,
  [Role.ADMIN]: Lang.admin_users.role_admin,
}

export default function UserAdmin() {
  const admin = useUserAdmin()

  // Wait for the session, then only render for Admin (others are sent to /403).
  if (!admin.guard.ready || !admin.guard.allowed) return null

  const statusChip = (u: IAdminUser) => (
    <Chip
      size="small"
      sx={styles.chip}
      color={u.isLocked ? 'error' : 'success'}
      label={trans(
        u.isLocked
          ? Lang.admin_users.status_locked
          : Lang.admin_users.status_active,
      )}
    />
  )

  const lockButton = (u: IAdminUser) =>
    admin.canToggle(u) ? (
      <Button
        size="small"
        type={u.isLocked ? 'secondary' : 'danger'}
        sx={styles.actionButton}
        onClick={() => admin.confirmToggle(u)}
      >
        {trans(u.isLocked ? Lang.admin_users.unlock : Lang.admin_users.lock)}
      </Button>
    ) : (
      <Typography variant="c4" title={trans(Lang.admin_users.cannot_lock)}>
        -
      </Typography>
    )

  const columns: IColumn<IAdminUser>[] = [
    { title: trans(Lang.admin_users.col_name), field: 'name', align: 'left' },
    { title: trans(Lang.admin_users.col_email), field: 'email', align: 'left' },
    {
      title: trans(Lang.admin_users.col_role),
      render: (u) => trans(ROLE_LABEL[u.role] ?? u.role),
    },
    { title: trans(Lang.admin_users.col_status), render: statusChip },
    {
      title: trans(Lang.admin_users.col_created),
      render: (u) => formatDateTime(u.createdAt, admin.locale),
    },
    { title: trans(Lang.admin_users.col_action), render: lockButton },
  ]

  return (
    <PageLayout
      title={trans(Lang.admin_users.name)}
      subTitle={trans(Lang.admin_users.subtitle)}
    >
      <Box sx={styles.container}>
        <Box sx={styles.filters}>
          <Box sx={styles.search}>
            <Input
              name="keyword"
              isRequired={false}
              label={trans(Lang.admin_users.search)}
              maxLength={255}
              value={admin.keyword}
              onChange={admin.setKeyword}
            />
          </Box>
          <Box sx={styles.roleSelect}>
            <Select
              label={trans(Lang.admin_users.role)}
              data={ROLE_OPTIONS}
              value={admin.role}
              onChange={admin.setRole}
            />
          </Box>
          {admin.data && (
            <Typography variant="c3" sx={styles.total}>
              {trans(Lang.admin_users.total, [admin.data.totalItem])}
            </Typography>
          )}
          <ToggleButtonGroup
            exclusive
            size="small"
            value={admin.view}
            sx={styles.viewToggle}
            onChange={(_, v) => v && admin.setView(v)}
          >
            <ToggleButton value="table">
              {trans(Lang.admin_users.view_table)}
            </ToggleButton>
            <ToggleButton value="grid">
              {trans(Lang.admin_users.view_grid)}
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {admin.view === 'table' ? (
          <DataTable<IAdminUser>
            columns={columns}
            data={admin.data}
            onPageChange={admin.setPage}
          />
        ) : (
          <GridView<IAdminUser>
            data={admin.data}
            getKey={(u) => u.id}
            columns={{ xs: 1, sm: 2, md: 3, lg: 3 }}
            onPageChange={admin.setPage}
            renderItem={(u) => (
              <Card sx={styles.card} data-testid="user-card">
                <Box sx={styles.cardHeader}>
                  <Typography variant="h5" sx={styles.cardName}>
                    {u.name}
                  </Typography>
                  {statusChip(u)}
                </Box>
                <Typography variant="c2" sx={styles.cardEmail}>
                  {u.email}
                </Typography>
                <Typography variant="c3">
                  {trans(ROLE_LABEL[u.role] ?? u.role)} ·{' '}
                  {formatDateTime(u.createdAt, admin.locale)}
                </Typography>
                <Box sx={styles.cardActions}>{lockButton(u)}</Box>
              </Card>
            )}
          />
        )}
      </Box>
    </PageLayout>
  )
}
