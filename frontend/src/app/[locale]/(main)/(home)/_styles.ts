/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

const SHOPEE_RED = '#ee4d2d'
const SHOPEE_RED_HOVER = '#d73211'
const SHOPEE_TINT = '#ffeee8'
const CANVAS_BG = '#f5f5f5'
const CARD_BG = '#ffffff'
const BORDER = '#e8e8e8'
const TEXT_PRIMARY = '#222222'
const TEXT_MUTED = '#757575'

export const styles = {
  pageLayout: {
    marginTop: '0 !important',
    backgroundColor: CANVAS_BG,
    color: TEXT_PRIMARY,
    width: '100%',
    paddingBottom: pxToRem(48),
  },
  pageContent: {
    maxWidth: '100% !important',
    paddingInline: '0 !important',
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(14),
    paddingBlock: pxToRem(18),
    paddingInline: pxToRem(16),
    maxWidth: pxToRem(1200),
    width: '100%',
    marginInline: 'auto',
    color: TEXT_PRIMARY,
    // Scope light-mode overrides for shared GridView / Pagination / Empty without touching shared components
    '& .MuiPaginationItem-root': {
      color: '#333333 !important',
      borderColor: '#d9d9d9 !important',
      backgroundColor: `${CARD_BG} !important`,
      borderRadius: pxToRem(2),
      '& svg': { color: '#444444 !important', fill: '#444444 !important' },
      '&:hover': {
        borderColor: `${SHOPEE_RED} !important`,
        color: `${SHOPEE_RED} !important`,
      },
    },
    '& .MuiPaginationItem-root.Mui-selected': {
      backgroundColor: `${SHOPEE_RED} !important`,
      color: '#ffffff !important',
      borderColor: `${SHOPEE_RED} !important`,
      '&:hover': {
        backgroundColor: `${SHOPEE_RED_HOVER} !important`,
        color: '#ffffff !important',
      },
    },
  },

  // ---- Shop Profile Banner (shown only when viewing a specific Shop) ----
  shopHero: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 380px) minmax(0, 1fr)' },
    alignItems: 'center',
    gap: { xs: pxToRem(18), md: pxToRem(28) },
    padding: { xs: pxToRem(16), md: pxToRem(22) },
    borderRadius: pxToRem(3),
    backgroundColor: CARD_BG,
    border: `1px solid ${BORDER}`,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
  },
  shopHeroLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: pxToRem(16),
    paddingRight: { md: pxToRem(24) },
    borderRight: { md: `1px solid ${BORDER}` },
  },
  shopAvatarWrap: {
    position: 'relative',
    flexShrink: 0,
    paddingBottom: pxToRem(8),
  },
  shopAvatar: {
    width: pxToRem(72),
    height: pxToRem(72),
    borderRadius: '50%',
    backgroundColor: '#fafafa',
    color: SHOPEE_RED,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: pxToRem(28),
    fontWeight: 700,
    border: `2px solid ${BORDER}`,
  },
  shopBadge: {
    position: 'absolute',
    left: '50%',
    bottom: 0,
    transform: 'translateX(-50%)',
    whiteSpace: 'nowrap',
    padding: `${pxToRem(1)} ${pxToRem(6)}`,
    borderRadius: pxToRem(2),
    backgroundColor: SHOPEE_RED,
    color: '#ffffff',
    fontSize: pxToRem(10),
    fontWeight: 700,
  },
  shopIdentity: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(4),
    minWidth: 0,
  },
  shopName: {
    fontWeight: 600,
    color: TEXT_PRIMARY,
    lineHeight: 1.3,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  shopStatusRow: {
    display: 'flex',
    alignItems: 'center',
    gap: pxToRem(6),
  },
  onlineDot: {
    width: pxToRem(8),
    height: pxToRem(8),
    borderRadius: '50%',
    backgroundColor: '#26aa99',
    display: 'inline-block',
  },
  shopActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(8),
    marginTop: pxToRem(6),
  },
  shopChatBtn: {
    padding: `${pxToRem(6)} ${pxToRem(14)}`,
    borderRadius: pxToRem(2),
    border: `1px solid ${SHOPEE_RED}`,
    backgroundColor: SHOPEE_TINT,
    color: SHOPEE_RED,
    fontSize: pxToRem(13),
    fontWeight: 500,
    cursor: 'pointer',
    '&:hover': { backgroundColor: '#ffe2d8' },
  },
  clearShopBtn: {
    padding: `${pxToRem(6)} ${pxToRem(14)}`,
    borderRadius: pxToRem(2),
    border: '1px solid #d9d9d9',
    backgroundColor: CARD_BG,
    color: '#555555',
    fontSize: pxToRem(13),
    fontWeight: 500,
    cursor: 'pointer',
    '&:hover': { backgroundColor: '#fafafa', borderColor: '#bdbdbd' },
  },
  shopMetrics: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'repeat(2, minmax(0, 1fr))',
      sm: 'repeat(3, minmax(0, 1fr))',
    },
    gap: `${pxToRem(12)} ${pxToRem(24)}`,
  },
  shopMetricItem: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: pxToRem(8),
  },
  shopMetricValue: {
    color: SHOPEE_RED,
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },

  // ---- Clean Filter & Category Tabs Bar ----
  toolbar: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(12),
    padding: `${pxToRem(16)} ${pxToRem(20)} 0`,
    borderRadius: pxToRem(3),
    backgroundColor: CARD_BG,
    border: `1px solid ${BORDER}`,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
    // Scoped light-mode styling for shared Input & Select
    '& label, & .MuiFormControl-root > div > p, & .MuiTypography-root': {
      color: TEXT_MUTED,
    },
    '& .MuiOutlinedInput-root': {
      backgroundColor: '#ffffff',
      color: TEXT_PRIMARY,
      borderRadius: pxToRem(2),
      borderColor: '#dcdcdc !important',
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#dcdcdc !important',
    },
    '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#b5b5b5 !important',
    },
    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: `${SHOPEE_RED} !important`,
    },
    '& .MuiInputBase-input, & .MuiSelect-select': {
      color: `${TEXT_PRIMARY} !important`,
      WebkitTextFillColor: `${TEXT_PRIMARY} !important`,
    },
    '& .MuiSvgIcon-root': {
      color: '#666666',
    },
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
    color: `${TEXT_MUTED} !important`,
    fontSize: pxToRem(13),
  },
  quickCats: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(4),
    borderTop: `1px solid #f0f0f0`,
    marginInline: pxToRem(-20),
    paddingInline: pxToRem(12),
  },
  catTab: {
    padding: `${pxToRem(11)} ${pxToRem(16)}`,
    border: 'none',
    borderBottom: '3px solid transparent',
    backgroundColor: 'transparent',
    color: '#555555',
    fontSize: pxToRem(14),
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'color 0.15s ease, border-color 0.15s ease',
    '&:hover': {
      color: SHOPEE_RED,
    },
  },
  catTabActive: {
    color: SHOPEE_RED,
    borderBottomColor: SHOPEE_RED,
    fontWeight: 600,
  },

  // ---- Grid wrapper so RecordSummary text is readable on #f5f5f5 ----
  gridWrapper: {
    '& > div:first-of-type, & > div:first-of-type .MuiTypography-root': {
      color: TEXT_MUTED,
    },
  },

  // ---- Clean Shopee-style Product Card ----
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
    textDecoration: 'none',
    color: TEXT_PRIMARY,
    borderRadius: pxToRem(2),
    backgroundColor: `${CARD_BG} !important`,
    border: `1px solid ${BORDER}`,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
    transition:
      'transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      borderColor: SHOPEE_RED,
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    },
  },
  imageBox: {
    width: '100%',
    aspectRatio: '1 / 1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fafafa',
    color: '#bdbdbd',
    fontSize: pxToRem(44),
    fontWeight: 600,
    borderBottom: '1px solid #f2f2f2',
    overflow: 'hidden',
    '& img': {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    },
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(6),
    padding: pxToRem(10),
    flex: 1,
  },
  name: {
    overflowWrap: 'anywhere',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    lineHeight: 1.38,
    minHeight: pxToRem(38),
    color: TEXT_PRIMARY,
    fontSize: pxToRem(14),
    fontWeight: 400,
  },
  categorySub: {
    color: '#888888',
    fontSize: pxToRem(12),
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: pxToRem(8),
    marginTop: 'auto',
    paddingTop: pxToRem(4),
  },
  price: {
    fontWeight: 600,
    color: `${SHOPEE_RED} !important`,
    fontSize: pxToRem(16),
  },
  stockText: {
    color: `${TEXT_MUTED} !important`,
    fontSize: pxToRem(12),
    whiteSpace: 'nowrap',
  },
  outOfStockText: {
    color: '#b91c1c !important',
    fontSize: pxToRem(12),
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  muted: { color: TEXT_MUTED },
} as const satisfies Record<string, SxProps<Theme>>
