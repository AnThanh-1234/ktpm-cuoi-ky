/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

const ACCENT = '#ee4d2d'
const ACCENT_BRIGHT = '#ff6b4a'
const SURFACE = 'rgba(18, 24, 38, 0.92)'
const BORDER = 'rgba(255, 255, 255, 0.09)'

export const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(20),
    paddingBlock: pxToRem(20),
    maxWidth: pxToRem(1200),
    width: '100%',
    marginInline: 'auto',
  },

  // ---- Modern Ecommerce Hero Banner ----
  hero: {
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(10),
    padding: { xs: pxToRem(20), md: pxToRem(28) },
    borderRadius: pxToRem(14),
    background:
      'linear-gradient(125deg, rgba(238, 77, 45, 0.24) 0%, rgba(18, 24, 38, 0.96) 52%, rgba(0, 123, 227, 0.2) 100%)',
    border: `1px solid ${BORDER}`,
    boxShadow: '0 10px 32px rgba(0, 0, 0, 0.26)',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    padding: `${pxToRem(4)} ${pxToRem(12)}`,
    borderRadius: pxToRem(999),
    backgroundColor: ACCENT,
    color: '#fff',
    fontSize: pxToRem(11),
    fontWeight: 700,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  heroHeading: {
    fontWeight: 800,
    color: '#fff',
    lineHeight: 1.25,
    maxWidth: pxToRem(680),
  },
  heroDesc: {
    color: 'text.secondary',
    maxWidth: pxToRem(680),
    lineHeight: 1.55,
  },

  // ---- Filter & Quick Category Toolbar ----
  toolbar: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(14),
    padding: { xs: pxToRem(14), md: pxToRem(18) },
    borderRadius: pxToRem(12),
    backgroundColor: SURFACE,
    border: `1px solid ${BORDER}`,
  },
  filters: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: pxToRem(16),
  },
  search: { width: { xs: '100%', sm: pxToRem(380) }, maxWidth: '100%' },
  categorySelect: { width: { xs: '100%', sm: pxToRem(260) }, maxWidth: '100%' },
  total: {
    alignSelf: 'center',
    marginLeft: { md: 'auto' },
    color: 'text.secondary',
    fontWeight: 600,
  },
  quickCats: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(8),
    paddingTop: pxToRem(4),
    borderTop: `1px solid ${BORDER}`,
  },
  catPill: {
    padding: `${pxToRem(6)} ${pxToRem(14)}`,
    borderRadius: pxToRem(999),
    border: `1px solid ${BORDER}`,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    color: 'text.secondary',
    fontSize: pxToRem(13),
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    '&:hover': {
      borderColor: ACCENT_BRIGHT,
      color: '#fff',
      backgroundColor: 'rgba(238, 77, 45, 0.12)',
    },
  },
  catPillActive: {
    borderColor: ACCENT,
    backgroundColor: 'rgba(238, 77, 45, 0.2)',
    color: '#fff',
    fontWeight: 700,
  },
  shopFilterBanner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: pxToRem(12),
    padding: `${pxToRem(10)} ${pxToRem(16)}`,
    borderRadius: pxToRem(10),
    backgroundColor: 'rgba(238, 77, 45, 0.14)',
    border: '1px solid rgba(238, 77, 45, 0.35)',
  },
  clearShopBtn: {
    padding: `${pxToRem(4)} ${pxToRem(12)}`,
    borderRadius: pxToRem(6),
    border: `1px solid ${ACCENT}`,
    backgroundColor: 'transparent',
    color: ACCENT_BRIGHT,
    fontSize: pxToRem(12),
    fontWeight: 600,
    cursor: 'pointer',
    '&:hover': { backgroundColor: ACCENT, color: '#fff' },
  },

  // ---- Shopee-inspired Product Cards ----
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
    textDecoration: 'none',
    color: 'inherit',
    borderRadius: pxToRem(10),
    backgroundColor: SURFACE,
    border: `1px solid ${BORDER}`,
    transition:
      'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      borderColor: ACCENT,
      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.38)',
      '& img': { transform: 'scale(1.04)' },
    },
  },
  imageBox: {
    position: 'relative',
    width: '100%',
    aspectRatio: '1 / 1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    color: 'text.secondary',
    fontSize: pxToRem(44),
    overflow: 'hidden',
    '& img': {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      transition: 'transform 0.3s ease',
    },
  },
  categoryTag: {
    position: 'absolute',
    top: pxToRem(8),
    left: pxToRem(8),
    padding: `${pxToRem(2)} ${pxToRem(8)}`,
    borderRadius: pxToRem(4),
    backgroundColor: 'rgba(13, 18, 30, 0.82)',
    backdropFilter: 'blur(4px)',
    color: '#e5e7eb',
    fontSize: pxToRem(11),
    fontWeight: 600,
    border: `1px solid ${BORDER}`,
  },
  variantTag: {
    position: 'absolute',
    top: pxToRem(8),
    right: pxToRem(8),
    padding: `${pxToRem(2)} ${pxToRem(8)}`,
    borderRadius: pxToRem(4),
    backgroundColor: 'rgba(238, 77, 45, 0.9)',
    color: '#fff',
    fontSize: pxToRem(11),
    fontWeight: 700,
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(8),
    padding: pxToRem(14),
    flex: 1,
  },
  name: {
    overflowWrap: 'anywhere',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    lineHeight: 1.4,
    minHeight: pxToRem(40),
    color: '#f3f4f6',
    fontWeight: 600,
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: pxToRem(8),
    marginTop: 'auto',
    paddingTop: pxToRem(4),
  },
  price: {
    fontWeight: 800,
    color: ACCENT_BRIGHT,
    fontSize: pxToRem(17),
  },
  muted: { color: 'text.secondary' },
  chip: { fontWeight: 600, fontSize: pxToRem(11) },
} as const satisfies Record<string, SxProps<Theme>>
