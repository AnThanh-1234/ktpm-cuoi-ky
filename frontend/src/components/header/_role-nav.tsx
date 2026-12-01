/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box } from '@mui/material'
import { trans } from '@/shared/utils'
import { IRoleNavProps } from './_interface'
import { getRoleNavActions } from './_nav-registry'
import { styles } from './_styles'

/**
 * Renders navigation links registered for Admin / Seller roles.
 */
export function RoleNavLinks({ role, onNavigate }: IRoleNavProps) {
  const actions = getRoleNavActions(role)
  if (actions.length === 0) return null

  return (
    <Box sx={styles.roleNavGroup}>
      {actions.map((action) => (
        <Box
          key={action.key}
          component="button"
          type="button"
          onClick={() => onNavigate(action.path)}
          sx={styles.roleNavBtn}
        >
          {trans(action.labelKey)}
        </Box>
      ))}
    </Box>
  )
}
