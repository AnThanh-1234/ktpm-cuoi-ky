/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

const BRAND_ORANGE = '#ee4d2d'

export const styles = {
  pageLayout: {
    backgroundColor: '#f5f5f5',
  },
  pageContent: {
    padding: 0,
  },
  container: {
    maxWidth: pxToRem(1200),
    margin: '0 auto',
    padding: {
      xs: `${pxToRem(16)} ${pxToRem(12)}`,
      md: `${pxToRem(24)} ${pxToRem(16)}`,
    },
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: '240px minmax(0, 1fr)' },
    gap: pxToRem(20),
    alignItems: 'start',
  },

  /* ---- Sidebar ---- */
  sidebar: {
    backgroundColor: '#ffffff',
    border: '1px solid #e8e8e8',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  sidebarUser: {
    display: 'flex',
    alignItems: 'center',
    gap: pxToRem(12),
    padding: pxToRem(16),
    borderBottom: '1px solid #efefef',
  },
  sidebarAvatar: {
    width: pxToRem(46),
    height: pxToRem(46),
    borderRadius: '9999px',
    backgroundColor: BRAND_ORANGE,
    color: '#ffffff',
    fontWeight: 800,
    fontSize: '1.15rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sidebarUserMeta: {
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  sidebarUserName: {
    color: '#222222',
    fontWeight: 700,
    fontSize: '0.92rem',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  sidebarUserEmail: {
    color: '#757575',
    fontSize: '0.76rem',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  navList: {
    display: 'flex',
    flexDirection: 'column',
    padding: `${pxToRem(8)} 0`,
  },
  navItem: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${pxToRem(10)} ${pxToRem(16)}`,
    border: 'none',
    borderLeft: '3px solid transparent',
    backgroundColor: 'transparent',
    color: '#333333',
    fontSize: '0.88rem',
    fontWeight: 500,
    textAlign: 'left',
    cursor: 'pointer',
    fontFamily: 'inherit',
    textDecoration: 'none',
    transition: 'background-color 140ms ease, color 140ms ease',
    '&:hover': {
      backgroundColor: '#fafafa',
      color: BRAND_ORANGE,
    },
  },
  navItemActive: {
    borderLeftColor: BRAND_ORANGE,
    backgroundColor: '#fff5f2',
    color: BRAND_ORANGE,
    fontWeight: 700,
  },
  navDivider: {
    height: '1px',
    backgroundColor: '#f0f0f0',
    margin: `${pxToRem(6)} ${pxToRem(16)}`,
  },

  /* ---- Main Content Card ---- */
  panel: {
    backgroundColor: '#ffffff',
    border: '1px solid #e8e8e8',
    borderRadius: '3px',
    padding: { xs: pxToRem(16), md: pxToRem(28) },
    minHeight: pxToRem(420),
  },
  panelHeader: {
    paddingBottom: pxToRem(16),
    marginBottom: pxToRem(22),
    borderBottom: '1px solid #efefef',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: pxToRem(16),
    flexWrap: 'wrap',
  },
  panelTitle: {
    color: '#222222',
    fontWeight: 700,
    fontSize: '1.15rem',
  },
  panelDesc: {
    color: '#757575',
    fontSize: '0.85rem',
    marginTop: pxToRem(4),
  },
  readyBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: `${pxToRem(3)} ${pxToRem(10)}`,
    borderRadius: '2px',
    backgroundColor: '#ffeee8',
    border: '1px solid #f7c5b8',
    color: BRAND_ORANGE,
    fontSize: '0.75rem',
    fontWeight: 600,
  },

  /* ---- Account Info Grid ---- */
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '180px minmax(0, 1fr)' },
    rowGap: pxToRem(16),
    columnGap: pxToRem(16),
    alignItems: 'center',
    marginBottom: pxToRem(24),
  },
  infoLabel: {
    color: '#757575',
    fontSize: '0.88rem',
    textAlign: { xs: 'left', sm: 'right' },
  },
  infoValue: {
    color: '#222222',
    fontSize: '0.92rem',
    fontWeight: 600,
  },
  roleChip: {
    display: 'inline-block',
    padding: `${pxToRem(2)} ${pxToRem(10)}`,
    borderRadius: '2px',
    backgroundColor: '#f5f5f5',
    border: '1px solid #dcdcdc',
    color: '#333333',
    fontSize: '0.8rem',
    fontWeight: 600,
  },

  /* ---- Placeholder / Scaffold Boxes ---- */
  placeholderBox: {
    border: '1px dashed #d9d9d9',
    borderRadius: '3px',
    backgroundColor: '#fafafa',
    padding: pxToRem(20),
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(8),
  },
  placeholderTitle: {
    color: '#222222',
    fontWeight: 700,
    fontSize: '0.94rem',
  },
  placeholderDesc: {
    color: '#666666',
    fontSize: '0.86rem',
    lineHeight: 1.6,
  },
  placeholderActions: {
    display: 'flex',
    alignItems: 'center',
    gap: pxToRem(12),
    flexWrap: 'wrap',
    marginTop: pxToRem(8),
  },

  /* ---- Payment Cards ---- */
  sectionSubTitle: {
    color: '#222222',
    fontWeight: 700,
    fontSize: '0.9rem',
    marginBottom: pxToRem(12),
  },
  paymentGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
    gap: pxToRem(12),
    marginBottom: pxToRem(20),
  },
  paymentCard: {
    border: '1px solid #e5e5e5',
    borderRadius: '3px',
    padding: pxToRem(16),
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(6),
  },
  paymentCardTitle: {
    color: '#222222',
    fontWeight: 700,
    fontSize: '0.9rem',
  },
  paymentCardDesc: {
    color: '#757575',
    fontSize: '0.82rem',
    lineHeight: 1.5,
  },
} as const satisfies Record<string, SxProps<Theme>>
