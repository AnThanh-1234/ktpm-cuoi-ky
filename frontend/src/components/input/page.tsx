/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'
import {
  Box,
  FormControl,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material'
import { useRef, useState } from 'react'
import { styles, IInputProps } from './index'
import {
  commonStyles,
  errorStyles,
  mergeSx,
  successStyles,
} from '@/shared/shared.styles'
import { colors } from '@/theme/colors'
import { numberOnly, pxToRem } from '@/shared/utils'
import EllipsisTooltip from '../ellipsis-tooltip'
import Visibility from '@/components/icons/visibility'
import VisibilityOff from '@/components/icons/visibility-off'
import Check from '@/components/icons/check-circle-2'
import { isPositiveInteger } from '@/shared/validation'

export default function Input({
  showMsgError = true,
  isRequired = true,
  viewer = false,
  fullWidth = false,
  inputType = 'primary',
  isSuccess = false,
  ...props
}: IInputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const prevValueRef = useRef<string>('')

  const isPassword = props.type === 'password'
  const isInteger = props.type === 'integer'
  const isAlphaNumeric = props.type === 'alphanumeric'
  const hasError = !!props.msgError && props.msgError !== ''

  const _handleTogglePassword = () => {
    setShowPassword((prev) => !prev)
  }

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    prevValueRef.current = e.target.value
    props.onFocus?.()
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    let currentValue = e.target.value

    if (isInteger && currentValue !== '' && currentValue !== '-') {
      let numVal = parseInt(currentValue, 10)
      let isChanged = false

      if (props.minValue !== undefined && numVal < props.minValue) {
        numVal = props.minValue
        isChanged = true
      }

      if (isChanged) {
        currentValue = numVal.toString()
        props.onChange?.(currentValue)
      }
    }
    props.onBlur?.()
    if (currentValue !== prevValueRef.current) {
      props.onEndEditing?.()
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value
    if (isAlphaNumeric) {
      val = val.replace(/[^a-zA-Z0-9]/g, '')
    }

    if (isInteger) {
      if (!isPositiveInteger(val)) {
        val = numberOnly(val)
      }
      if (val === '') {
        props.onChange?.('')
        return
      }
      if (val !== '-') {
        const numVal = parseInt(val, 10)
        if (props.maxValue !== undefined && numVal > props.maxValue) {
          return
        }
      }
    }

    props.onChange?.(val)
  }

  return (
    <FormControl
      sx={[commonStyles.formControl, { width: '100%' }]}
      fullWidth={fullWidth}
    >
      {props.label && (
        <Box>
          <Typography
            sx={mergeSx(commonStyles.formLabel, props.sxFormLabel)}
            variant={props.varianLabel || 't3'}
          >
            {props.label}
          </Typography>
          {isRequired && (
            <Typography
              color={colors.red.main}
              variant={props.varianLabel || 't3'}
            >
              {' *'}
            </Typography>
          )}
        </Box>
      )}
      {!viewer && (
        <TextField
          hiddenLabel
          rows={props.rows}
          maxRows={props.maxRows}
          minRows={props.minRows}
          multiline={props.multiline}
          value={props.value ?? ''}
          disabled={props.disabled}
          inputMode={isInteger ? 'numeric' : props.inputMode}
          error={!!props.msgError && props.msgError !== '' && showMsgError}
          helperText={showMsgError ? props.msgError : undefined}
          id={props.id}
          type={
            isPassword
              ? !showPassword
                ? 'password'
                : 'text'
              : isInteger
                ? 'text'
                : props.type
          }
          name={props.name}
          placeholder={
            props.placeholder ||
            (typeof props.label == 'string' ? props.label : '')
          }
          autoComplete={props.autoComplete}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          fullWidth
          variant="outlined"
          color={props.msgError ? 'error' : 'primary'}
          inputRef={props.inputRef}
          sx={[
            (theme) => styles.input(theme, inputType),
            ...(hasError ? [errorStyles.outlinedInput] : []),
            ...(isSuccess ? [successStyles.outlinedInput] : []),
            ...(props.multiline ? [styles.multilineStyle] : []),
            ...(Array.isArray(props.sx)
              ? props.sx
              : props.sx
                ? [props.sx]
                : []),
          ]}
          slotProps={{
            input: {
              // mark scroll to when has error
              'data-error': hasError,
              inputProps: {
                maxLength: props.maxLength,
                readOnly: props.readonly,
              },
              startAdornment: props.startIcon && (
                <Box sx={{ ml: pxToRem(15) }}>{props.startIcon}</Box>
              ),
              // show/hide function
              ...(isPassword
                ? {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Box
                          sx={styles.buttonVis}
                          onClick={_handleTogglePassword}
                          tabIndex={-1}
                        >
                          {showPassword ? <Visibility /> : <VisibilityOff />}
                        </Box>
                      </InputAdornment>
                    ),
                  }
                : {
                    endAdornment: props.endIcon && (
                      <Box sx={{ mr: pxToRem(15) }}>{props.endIcon}</Box>
                    ),
                  }),
              ...(!isPassword &&
                isSuccess && {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Box sx={{ mr: pxToRem(10) }}>
                        <Check width={16} height={16} />
                      </Box>
                    </InputAdornment>
                  ),
                }),
            } as any,
          }}
        />
      )}
      {viewer &&
        (() => {
          const isHtml = props.type === 'html'
          const isMultiline = props.multiline || isHtml

          return (
            <Box
              sx={[
                styles.viewerBox,
                styles.viewerBoxFlex,
                isMultiline && styles.viewerBoxMultiline,
                ...(Array.isArray(props.sx)
                  ? props.sx
                  : props.sx
                    ? [props.sx]
                    : []),
              ]}
            >
              {/* START ADORNMENT */}
              {props.startIcon && (
                <Box
                  sx={[
                    styles.viewerStartAdornment,
                    isMultiline && styles.viewerAdornmentMultiline,
                  ]}
                >
                  {props.startIcon}
                </Box>
              )}

              {/* TEXT CONTENT */}
              <Box
                sx={[
                  styles.viewerTextBox,
                  styles.viewerTextBoxFlex,
                  isMultiline && styles.viewerTextBoxMultiline,
                ]}
              >
                {isPassword && !showPassword ? (
                  '•'.repeat(props.value?.toString().length ?? 0)
                ) : isHtml ? (
                  // RENDER HTML
                  <Box
                    // ql-editor class so Quill list-marker CSS targets the rendered HTML
                    className="ql-editor"
                    sx={[styles.viewerHtmlContent, styles.viewerData]}
                    dangerouslySetInnerHTML={{
                      __html: props.value?.toString() ?? '',
                    }}
                  />
                ) : isMultiline ? (
                  // RENDER MULTILINE TEXT
                  <Typography variant="c3" sx={styles.viewerData}>
                    {props.value?.toString() ?? ''}
                  </Typography>
                ) : (
                  // RENDER SINGLE LINE TEXT
                  <EllipsisTooltip
                    variant="c3"
                    title={props.value?.toString() ?? ''}
                    sx={styles.viewerData}
                  />
                )}
              </Box>

              {/* END ADORNMENT */}
              {isPassword ? (
                <Box
                  sx={[
                    styles.viewerPasswordBox,
                    styles.viewerPasswordBoxFlex,
                    isMultiline && styles.viewerAdornmentMultiline,
                  ]}
                  onClick={_handleTogglePassword}
                >
                  {showPassword ? <Visibility /> : <VisibilityOff />}
                </Box>
              ) : (
                <>
                  {(props as any).suffix && (
                    <Typography
                      sx={[
                        styles.viewerSuffix,
                        isMultiline && styles.viewerAdornmentMultiline,
                      ]}
                    >
                      {(props as any).suffix}
                    </Typography>
                  )}
                  {props.endIcon && (
                    <Box
                      sx={[
                        styles.viewerEndAdornment,
                        isMultiline && styles.viewerAdornmentMultiline,
                      ]}
                    >
                      {props.endIcon}
                    </Box>
                  )}
                  {!isPassword && isSuccess && (
                    <Box
                      sx={[
                        styles.viewerSuccessIcon,
                        isMultiline && styles.viewerAdornmentMultiline,
                      ]}
                    >
                      <Check width={16} height={16} />
                    </Box>
                  )}
                </>
              )}
            </Box>
          )
        })()}
    </FormControl>
  )
}
