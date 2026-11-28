/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import {
  Box,
  FormControlLabel,
  Checkbox,
  FormLabel,
  Typography,
} from '@mui/material'
import { ICheckboxGroupProps } from './_interface'
import { styles } from './_styles'
import { pxToRem, trans } from '@/shared/utils'
import CheckedIcon from '@/components/icons/checked'
import UnCheckIcon from '@/components/icons/uncheck'
import { mergeSx } from '@/shared/shared.styles'

export const CHECKBOX_SIZE_CONFIG = {
  small: { box: pxToRem(13), icon: 13, variant: 'c4' },
  medium: { box: pxToRem(20), icon: 20, variant: 'c3' },
  large: { box: pxToRem(30), icon: 30, variant: 'c2' },
} as const

export default function CheckboxGroup({
  label,
  value = [],
  options,
  onChange,
  required = false,
  fullWidth = false,
  msgError,
  showMsgError = true,
  disabled = false,
  sx,
  checkboxGroupSx,
  requireAtLeastOne = false,
  size = 'small',
}: ICheckboxGroupProps) {
  const sizeConfig = CHECKBOX_SIZE_CONFIG[size]

  const handleToggle = (optionValue: string | number) => {
    if (disabled) return

    const currentIndex = value.indexOf(optionValue)
    const newValues = [...value]

    if (currentIndex === -1) {
      newValues.push(optionValue)
    } else {
      if (requireAtLeastOne && value.length === 1) {
        return
      }
      newValues.splice(currentIndex, 1)
    }

    onChange(newValues)
  }

  // Build label with required asterisk
  const labelText = label ? (
    <>
      {label}
      {required && <span style={styles.requiredAterisk}>&nbsp;*</span>}
    </>
  ) : null

  return (
    <Box
      sx={[
        styles.container,
        fullWidth && { width: '100%' },
        ...(sx ? (Array.isArray(sx) ? sx : [sx]) : []),
      ]}
    >
      {labelText && (
        <Box sx={styles.labelWrapper}>
          <FormLabel component="legend">{labelText}</FormLabel>
        </Box>
      )}

      <Box
        sx={[
          styles.checkboxGroup,
          ...(checkboxGroupSx
            ? Array.isArray(checkboxGroupSx)
              ? checkboxGroupSx
              : [checkboxGroupSx]
            : []),
        ]}
      >
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            sx={mergeSx(styles.control)}
            label={
              <Box>
                {typeof option.label === 'string' ? (
                  <Typography variant={sizeConfig.variant}>
                    {trans(option.label)}
                  </Typography>
                ) : (
                  trans(option.label)
                )}
              </Box>
            }
            control={
              <Checkbox
                sx={{
                  ...styles.checkbox,
                  width: sizeConfig.box,
                  height: sizeConfig.box,
                }}
                icon={
                  <UnCheckIcon
                    width={sizeConfig.icon}
                    height={sizeConfig.icon}
                  />
                }
                checkedIcon={
                  <CheckedIcon
                    width={sizeConfig.icon}
                    height={sizeConfig.icon}
                    color="green"
                  />
                }
                checked={value.includes(option.value)}
                onChange={() => handleToggle(option.value)}
                disabled={
                  disabled ||
                  option.disabled ||
                  (requireAtLeastOne &&
                    value.length === 1 &&
                    value.includes(option.value))
                }
              />
            }
          />
        ))}
      </Box>

      {showMsgError && msgError && (
        <Box sx={labelText ? styles.errorMessage : styles.errorMessageNoLabel}>
          {msgError}
        </Box>
      )}
    </Box>
  )
}
