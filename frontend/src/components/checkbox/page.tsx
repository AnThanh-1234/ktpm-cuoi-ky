/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

'use client'

import { Checkbox, FormControlLabel, Typography } from '@mui/material'
import { Box, Stack } from '@mui/material'
import { CHECKBOX_SIZE_CONFIG, ICheckBoxProps, styles } from '.'

import CheckedIcon from '@/components/icons/checked'
import UnCheckIcon from '@/components/icons/uncheck'
import { mergeSx } from '@/shared/shared.styles'

export default function CheckBox({ size = 'small', ...props }: ICheckBoxProps) {
  const sizeConfig = CHECKBOX_SIZE_CONFIG[size]
  return (
    <Stack sx={{ position: 'relative' }}>
      <FormControlLabel
        disabled={props.disable ?? false}
        sx={[
          styles.control,
          props.disable && !props.checked ? { opacity: 0.5 } : {},
          ...(Array.isArray(props.controlSx)
            ? props.controlSx
            : [props.controlSx]),
        ]}
        label={
          <Box>
            {typeof props.label === 'string' ? (
              <Typography variant={props.variant ?? sizeConfig.variant}>
                {props.label}
              </Typography>
            ) : (
              props.label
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
              <UnCheckIcon width={sizeConfig.icon} height={sizeConfig.icon} />
            }
            checkedIcon={
              <CheckedIcon width={sizeConfig.icon} height={sizeConfig.icon} />
            }
            checked={props.checked || false}
            onChange={(_, e) => props.onChange?.(e)}
          />
        }
      />
    </Stack>
  )
}
