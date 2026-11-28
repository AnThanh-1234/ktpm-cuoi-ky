/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { Theme } from '@mui/material/styles'
import { InputType } from '.'
import { StyleValue } from '@/shared/shared.styles'
import { effects } from '@/theme/effects'
import { typography } from '@/theme/customizations/typography'
import { fontWeights } from '@/theme/resources'

export const styles = {
  buttonVis: (_: Theme) => ({
    cursor: 'pointer',
    ml: 0,
    mr: pxToRem(10),
  }),
  input: (_: Theme, inputType: InputType) => ({
    // Customer style for
    '& .MuiInputBase-root': {
      ...(inputType === 'secondary' && {
        borderRadius: effects.borderRadius.full,
        backgroundColor: '#222',
      }),
    },
    '& .MuiInputBase-input': {
      ...(inputType === 'secondary' && {
        height: pxToRem(50),
        ...typography.text[16],
      }),
    },
    '& .MuiFormHelperText-root': { mr: 0 },
  }),

  viewerBox: {
    display: 'grid',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    gap: pxToRem(8),
    width: '100%',
    borderRadius: pxToRem(8),
    padding: `0 ${pxToRem(16)}`,
    minHeight: pxToRem(48),
    boxSizing: 'border-box',
  },
  viewerData: {
    fontWeight: fontWeights.bold,
    textAlign: 'left',
    width: '100%',
    '& .MuiTypography-root': {
      display: 'block',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      width: '100%',
    },
  },
  viewerPasswordBox: {
    display: 'flex',
    justifyContent: 'left',
    cursor: 'pointer',
    color: 'rgba(255, 255, 255, 0.6)',
    '&:hover': { color: '#fff' },
  },
  viewerTextBox: {
    overflow: 'hidden',
    display: 'flex',
    justifyContent: 'left',
    gap: pxToRem(10),
  },
  multilineStyle: {
    width: '100%',
    minWidth: '100%',
    height: 'auto',
    '& .MuiInputBase-root': {
      width: '100%',
      height: 'auto',
      padding: 0,
      alignItems: 'flex-start',
    },
    '& .MuiInputBase-input': {
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowWrap: 'anywhere',
    },
    '& .MuiInputBase-inputMultiline': {
      overflowY: 'auto !important',
      maxHeight: pxToRem(200),
    },
  },
  viewerBoxFlex: {
    display: 'flex',
    alignItems: 'center',
  },
  viewerStartAdornment: {
    display: 'flex',
    alignItems: 'center',
  },
  viewerTextBoxFlex: {
    flex: 1,
    minWidth: 0,
  },
  viewerPasswordBoxFlex: {
    ml: pxToRem(8),
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  viewerSuffix: {
    mr: pxToRem(15),
    color: '#E0E0E0',
  },
  viewerEndAdornment: {
    ml: pxToRem(8),
    display: 'flex',
    alignItems: 'center',
  },
  viewerSuccessIcon: {
    mr: pxToRem(10),
    ml: pxToRem(8),
    display: 'flex',
    alignItems: 'center',
  },
  viewerBoxMultiline: {
    alignItems: 'flex-start',
    py: pxToRem(12),
    minHeight: pxToRem(150),
  },
  viewerAdornmentMultiline: {
    mt: pxToRem(2),
  },
  viewerTextBoxMultiline: {
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    lineHeight: 1.5,
  },
  viewerHtmlContent: {
    typography: 'c3',
    // Quill viewer (type="html"): list markers come from .ql-editor counter CSS
    // (quill.snow.css already loaded by RichTextEditor). Self-selector strips
    // Quill's base padding/height/overflow so the viewer layout stays clean.
    '&.ql-editor': {
      p: 0,
      height: 'auto',
      overflowY: 'visible',
    },
  },
} as const satisfies Record<string, StyleValue>
