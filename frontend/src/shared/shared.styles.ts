/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { colors } from '@/theme/colors'
import { outlinedInputClasses } from '@mui/material'
import { alpha, SxProps, Theme } from '@mui/material/styles'
import { pxToRem, toPercent } from './utils'
import { dimensions } from '@/theme/dimensions'
import { effects } from '@/theme/effects'
import { spacing, fontWeights, fontSizes } from '@/theme/resources'

export type StyleFn = (theme: Theme, ...args: any[]) => SxProps<Theme>
export type StyleValue = SxProps<Theme> | StyleFn

export function mergeSx(
  base: SxProps<Theme>,
  extra?: SxProps<Theme>,
  controlSx?: SxProps<Theme> | undefined,
) {
  if (!extra) return base
  return Array.isArray(extra) ? [base, ...extra] : [base, extra]
}

/**
 * Common style utilities
 * Reusable patterns across components
 */
export const commonStyles = {
  body: {
    background: colors.components.body.bg,
    color: colors.components.body.text,
  },
  main: (theme: Theme) => ({
    minHeight: `calc(100vh - ${dimensions.headerHeight})`,
    [theme.breakpoints.down('md')]: {
      minHeight: `calc(100vh - ${dimensions.headerHeightMobile} - var(--nudge-banner-height, 0px))`,
    },
  }),
  pointer: {
    cursor: 'pointer',
  },
  backdrop: {
    background: alpha('#000', 0.07),
    backdropFilter: 'blur(10px)',
  },
  messageError: {
    color: colors.error.main,
    marginLeft: 0,
    fontSize: pxToRem(12),
    fontWeight: fontWeights.regular,
  },
  w208: (_: Theme) => ({
    width: pxToRem(208),
  }),
  formControl: (_: Theme) => ({
    flex: 1,
    display: 'flex',
    gap: pxToRem(10),
  }),
  formLabel: (_: Theme) => ({
    color: colors.text.label,
    lineHeight: toPercent(175),
    letterSpacing: toPercent(0.56),
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
  }),
  formRequired: (_: Theme) => ({
    color: colors.text.label,
    lineHeight: toPercent(175),
    letterSpacing: toPercent(0.56),
  }),
  highlightBox: (_: Theme) => ({
    border: `1px solid ${colors.secondary.main}`,
    borderRadius: '8px',
    p: pxToRem(20),
    bgcolor: alpha(colors.secondary.main, 0.08),
  }),
  dynamicHighlightBox: (_: Theme, borderColor: string, bgColor: string) => ({
    border: `1px solid ${borderColor}`,
    borderRadius: '8px',
    p: pxToRem(20),
    bgcolor: bgColor,
  }),
  highlightBoxDanger: (_: Theme) => ({
    border: `1px solid ${colors.danger.main}`,
    borderRadius: '8px',
    p: pxToRem(20),
    gap: pxToRem(20),
    background: `${alpha(colors.danger.main, 0.08)}`,
  }),
  highlightBoxWarning: (_: Theme) => ({
    border: `1px solid ${colors.warning.main}`,
    borderRadius: '8px',
    p: pxToRem(20),
    background: `${alpha(colors.warning.main, 0.08)}`,
  }),
  previewThumbnailStyle: {
    aspectRatio: '3/4',
    width: pxToRem(200),
    maxWidth: '100%',
    height: 'auto',
    position: 'relative',
    borderRadius: effects.borderRadius.md,
  },
  previewBgImageStyle: {
    aspectRatio: '2/1',
    width: pxToRem(500),
    maxWidth: '100%',
    height: 'auto',
    position: 'relative',
    borderRadius: effects.borderRadius.md,
  },
  groupButton: (theme: Theme) => ({
    display: 'flex',
    gap: pxToRem(20),
    justifyContent: 'center',
    [theme.breakpoints.down('sm')]: {
      flexDirection: 'column',
      alignItems: 'center',
    },
  }),
  ellipsis: (_: Theme) => ({
    textOverflow: 'ellipsis',
    whiteSpace: 'pre',
    overflow: 'hidden',
  }),
  ellipsisLineClamp: (_: Theme, lineClamp: number) => ({
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: lineClamp,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  }),
  boxEvent: {
    cursor: 'pointer',
    '&:hover': { background: 'rgba(255,255,255,0.15)' },
  },
  textEvent: (_: Theme) => ({
    cursor: 'pointer',
    '&:hover': {
      textDecoration: 'underline',
      textUnderlineOffset: '0.2rem',
    },
  }),
  textLink: (_: Theme) => ({
    cursor: 'pointer',
    textDecoration: 'underline',
    textUnderlineOffset: '0.2rem',
    color: colors.secondary.main,
    '&:hover': {
      opacity: 0.8,
    },
  }),
  cardVisible: {
    overflow: 'visible !important',
  },
  tagLink: (_: Theme) => ({
    cursor: 'pointer',
    textDecoration: 'none',
    color: colors.secondary.main,
    '&:hover': {
      textDecoration: 'underline',
    },
  }),
  cardEffectProfile: (_: Theme) => ({
    overflow: 'visible',
    display: 'flex',
    flexDirection: 'column',
    p: pxToRem(20),
    gap: pxToRem(12),
    backgroundColor: '#1E1E1E',
    borderRadius: pxToRem(5),
    border: `1px solid #535353`,
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      boxShadow: `0 0 10px ${alpha(colors.secondary.main, 0.2)}`,
      border: '1px solid #00BBFF',
      backgroundColor: colors.backgroundButtons.secondary.main,
    },
    minWidth: 0,
    maxWidth: '100%',
  }),
  topUpHeader: (theme: Theme) => ({
    background:
      'linear-gradient(90deg, rgba(0, 187, 255, 0.1) 0%, rgba(0, 187, 255, 0.01) 100%)',
    borderRadius: pxToRem(8),
    px: pxToRem(16),
    py: pxToRem(16),
    mb: pxToRem(32),
    [theme.breakpoints.down('sm')]: {
      width: '100%',
      borderRadius: pxToRem(8),
      py: pxToRem(12),
    },
  }),
  dynamicTopUpHeader: (theme: Theme, backgroundColor: string) => ({
    background: backgroundColor,
    borderRadius: pxToRem(8),
    px: pxToRem(16),
    py: pxToRem(16),
    [theme.breakpoints.down('sm')]: {
      width: '100%',
      borderRadius: pxToRem(8),
      py: pxToRem(12),
    },
  }),
  insufficientBox: (theme: Theme) => ({
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: pxToRem(12),
    width: '100%',
    [theme.breakpoints.down('sm')]: {
      flexDirection: 'column',
      alignItems: 'center',
    },
  }),
  topUpBtn: (_: Theme) => ({
    display: 'flex !important',
    alignItems: 'center !important',
    justifyContent: 'center !important',

    minWidth: pxToRem(83),
    height: pxToRem(32),
    background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)',
    borderRadius: pxToRem(16),

    paddingTop: '0 !important',
    paddingBottom: '0 !important',
    paddingInline: pxToRem(16),
    overflow: 'visible !important',

    '& .MuiTypography-root, & span, &': {
      lineHeight: '1.5 !important',
      display: 'flex',
      alignItems: 'center',
    },
  }),
  tippingInfoWrapper: (theme: Theme) => ({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: pxToRem(15),
    overflow: 'hidden',
    border: '1px solid',
    borderColor: colors.secondary.main,
    flexShrink: 0,
    height: 'fit-content',
    minWidth: 0,
    maxWidth: '100%',
    [theme.breakpoints.down('sm')]: {
      width: '100%',
      padding: pxToRem(16),
    },
  }),
  modalThumbnailWrapper: (theme: Theme) => ({
    position: 'relative',
    borderRadius: pxToRem(5),
    overflow: 'hidden',
    width: pxToRem(180),
    height: pxToRem(180),
    flexShrink: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  }),
  flexCenter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexColCenter: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  absoluteFull: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  hideScroll: {
    overflowX: 'auto',
    '&::-webkit-scrollbar': { display: 'none' },
    scrollbarWidth: 'none',
  },
  hoverEffect: {
    cursor: 'pointer',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 12px 24px rgba(0,0,0,0.5)',
      zIndex: 1,
    },
  },
  spinIcon: {
    animation: 'spin 1.2s linear infinite',
    '@keyframes spin': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' },
    },
  },
  contentLayoutWidthMD: (theme: Theme) => ({
    // responsive
    px: 0,
    flexDirection: 'row' as any,
    [theme.breakpoints.up('md')]: { maxWidth: dimensions.contentMaxWidthMD },
    [theme.breakpoints.down('md')]: {
      maxWidth: dimensions.contentMaxWidthMD,
      flexDirection: 'column' as any,
    },
    [theme.breakpoints.down(1320)]: { px: pxToRem(20) },
  }),
  rowAlignItemCenter: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    minWidth: 0,
  },
} as const satisfies Record<string, StyleValue>

/**
 * Dialog/Modal shared patterns
 * Uses theme spacing and effects for consistency
 */
export const dialogStyles = {
  // Dialog paper - responsive width
  paper: (theme: Theme) => ({
    overflow: 'visible',
    background: alpha('#000', 0.35),
    backdropFilter: 'blur(2px)',

    '& .MuiDialog-paper': {
      backgroundColor: '#ffffff',
      color: colors.text.primary,
      borderRadius: effects.borderRadius.md,
      boxShadow: '0 8px 28px rgba(0, 0, 0, 0.14)',
      border: `1px solid ${colors.border.modal}`,
      margin: spacing.md,
      width: '100%',
      [theme.breakpoints.up('sm')]: { margin: 'auto', width: pxToRem(840) },
    },
  }),
  paperDialog: (theme: Theme) => ({
    '& .MuiDialog-paper': {
      [theme.breakpoints.up('sm')]: {
        width: pxToRem(500),
      },
    },
  }),
  // Dialog title - card style with responsive padding
  dialogTitle: (theme: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(16),
    position: 'relative',
    px: pxToRem(32),
    py: pxToRem(20),
    pr: pxToRem(32),
    [theme.breakpoints.down('md')]: {
      py: pxToRem(20),
      pl: pxToRem(20),
      pr: pxToRem(20),
    },
  }),

  // Close button - absolute positioned
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    transform: 'translate(50%, -50%)',
    zIndex: 10,
    background: '#ccc',
    padding: pxToRem(2),
    cursor: 'pointer',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
    borderRadius: '100%',
    '& svg': {
      width: pxToRem(14),
      height: pxToRem(14),
      fontSize: pxToRem(14),
    },
    '&:hover': { opacity: 0.9 },
  },

  iconClose: {
    width: pxToRem(24),
  },

  // Header content - icon + title wrapper
  headerContent: (_: Theme) => ({
    display: 'flex',
    alignItems: 'center',
    gap: pxToRem(10),
  }),

  // Dialog header icon
  icon: (theme: Theme) => ({
    fontSize: dimensions.iconSize.medium,
    [theme.breakpoints.up('sm')]: {
      fontSize: dimensions.iconSize.mlarge,
    },
  }),

  // Dialog title text
  titleText: (theme: Theme) => ({
    fontSize: pxToRem(22),
    fontWeight: fontWeights.bold,
    lineHeight: 1.4,
    [theme.breakpoints.up('sm')]: {
      fontSize: pxToRem(26),
    },
  }),

  // Dialog subtitle
  subtitle: (_: Theme) => ({
    lineHeight: 1.5,
  }),

  // Dialog note
  note: (_: Theme) => ({
    lineHeight: 1.5,
    mb: spacing.md,
    fontWeight: fontWeights.regular,
  }),

  // Dialog content
  content: (theme: Theme) => ({
    p: 0,
    px: pxToRem(32),
    pb: pxToRem(20),
    [theme.breakpoints.down('md')]: {
      px: pxToRem(20),
      pb: pxToRem(20),
    },
  }),

  // Summary row - item with divider
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    py: spacing.sm,
    '&:last-child': {
      borderTop: '1px solid',
      borderColor: colors.base.gray[100],
    },
    gap: pxToRem(10),
  },

  /* --------------------------------------------------------------------------*/
  /* ----------------------- MODAL RESULT SUCCESS/ERROR -----------------------*/
  rsPaper: (theme: Theme) => ({
    background: alpha('#000', 0.35),
    backdropFilter: 'blur(2px)',

    '& .MuiDialog-paper': {
      backgroundColor: '#ffffff',
      color: colors.text.primary,
      borderRadius: effects.borderRadius.md,
      boxShadow: '0 8px 28px rgba(0, 0, 0, 0.14)',
      border: `1px solid ${colors.border.modal}`,
      margin: spacing.md,
      [theme.breakpoints.up('sm')]: {
        margin: 'auto',
        width: pxToRem(640),
      },
    },
  }),
  rsRoot: (_: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(20),
  }),
  rsHeader: (_: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    textAlign: 'center',
  }),
  rsDialogTitle: (theme: Theme) => ({
    px: pxToRem(40),
    pr: `${pxToRem(40)} !important`,
    [theme.breakpoints.down('md')]: {
      px: pxToRem(24),
      pr: `${pxToRem(24)} !important`,
    },
  }),

  rsIcon: (_: Theme) => ({
    width: pxToRem(80),
  }),
  rsTitle: (_: Theme) => ({
    color: colors.secondary.main,
  }),
  rsTitleError: (_: Theme) => ({
    color: colors.error.main,
  }),
  rsDes: (_: Theme) => ({
    pt: pxToRem(20),
    fontWeight: fontWeights.black,
  }),
  hideCloseButton: {
    '& .MuiDialogTitle-root .MuiIconButton-root': {
      display: 'none !important',
    },
    '& button[aria-label="close"]': {
      display: 'none !important',
    },
  },

  /* --------------------------------------------------------------------------*/
  /* ----------------------- MODAL SECONDARY -----------------------*/
  paperSecondary: (_: Theme) => ({
    '& .MuiDialog-paper': {
      backgroundColor: '#ffffff',
      color: colors.text.primary,
      borderRadius: effects.borderRadius.md,
      boxShadow: '0 8px 28px rgba(0, 0, 0, 0.14)',
      border: `1px solid ${colors.border.modal}`,
      margin: 'auto',
      width: pxToRem(1080),
      overflow: 'hidden',
      gap: pxToRem(10),
    },
  }),
  headerContentSecondary: (_: Theme) => ({
    gap: pxToRem(20),
    px: pxToRem(20),
    pt: pxToRem(20),
    alignItems: 'center',
  }),
  contentSecondary: (_: Theme) => ({
    overflow: 'auto',
    pb: pxToRem(40),
    pt: pxToRem(40),
    px: pxToRem(20),
    alignItems: 'center',
  }),
} as const satisfies Record<string, SxProps<Theme>>

/**
 * Error state styling for form inputs
 * Used when input has validation errors
 */
export const errorStyles = {
  outlinedInput: (_: Theme) => ({
    '& .MuiOutlinedInput-root': {
      border: `1px solid ${colors.error.main} !important`,
      '&:hover': {
        borderColor: `${colors.error.main} !important`,
      },
      // Focus when error
      [`&.${outlinedInputClasses.focused}`]: {
        outline: `3px solid ${alpha(colors.error.main, 0.5)} !important`,
        borderColor: `${colors.error.main} !important`,
      },
    },
  }),
} as const satisfies Record<string, SxProps<Theme>>

/**
 * Error state styling for form inputs
 * Used when input has validation errors
 */
export const successStyles = {
  outlinedInput: (_: Theme) => ({
    '& .MuiInputBase-input': {
      // color: `${colors.greens.neon} !important`,
    },
    '& .MuiOutlinedInput-root': {
      border: `1px solid ${colors.greens.neon} !important`,
      '&:hover': {
        borderColor: `${colors.greens.neon} !important`,
      },
      // Focus when error
      [`&.${outlinedInputClasses.focused}`]: {
        outline: `3px solid ${alpha(colors.greens.neon, 0.5)} !important`,
        borderColor: `${colors.greens.neon} !important`,
      },
    },
  }),
} as const satisfies Record<string, SxProps<Theme>>

/**
 * Authentication shared styles
 * Consistent layout and visual structure across all authentication pages
 */
export const authStyles = {
  container: (_: Theme) => ({
    display: 'flex',
    justifyContent: 'center',
    paddingBlock: pxToRem(40),
    paddingInline: pxToRem(16),
  }),
  card: (theme: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignSelf: 'center',
    width: '100%',
    height: 'auto',
    padding: pxToRem(28),
    borderRadius: '3px',
    backgroundColor: '#ffffff',
    border: '1px solid #e8e8e8',
    boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
    [theme.breakpoints.up('sm')]: {
      maxWidth: pxToRem(440),
    },
  }),
  loginCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: pxToRem(430),
    height: 'auto',
    padding: { xs: pxToRem(20), sm: pxToRem(32) },
    borderRadius: '3px',
    backgroundColor: '#ffffff',
    border: '1px solid #e8e8e8',
    boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
  },
  headerCard: (_: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    width: '100%',
    gap: pxToRem(30),
  }),
  title: (_: Theme) => ({
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    color: colors.text.primary,
    fontWeight: 700,
    lineHeight: toPercent(150),
  }),
  groupIcons: (_: Theme) => ({
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
  }),
  iconButton: (theme: Theme) => ({
    padding: 0,
    width: pxToRem(45),
    height: pxToRem(45),
    transition: 'transform 0.2s ease-in-out',
    '&:hover': {
      filter: 'brightness(1.1)',
      transform: 'scale(1.1)',
    },
    [theme.breakpoints.down('sm')]: {
      width: pxToRem(40),
      height: pxToRem(40),
    },
  }),
  customDivider: {
    display: 'flex',
    alignItems: 'center',
    gap: pxToRem(10),
    mt: pxToRem(10),
  },
  textDivider: {
    color: colors.text.primary,
    lineHeight: toPercent(150),
    letterSpacing: toPercent(4),
  },
  customBorder: {
    flex: 1,
  },
  form: (_: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    gap: pxToRem(15),
  }),
  footerCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  footerMessages: {
    textAlign: 'center',
    mt: 2,
    display: 'flex',
    flexDirection: 'column',
  },
  mainButton: (_: Theme) => ({
    width: '100%',
  }),
  cardContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(20),
    mb: pxToRem(28),
  },
} as const satisfies Record<string, SxProps<Theme>>
