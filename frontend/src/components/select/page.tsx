/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { MenuItem, FormControl, Box, Typography, Stack } from '@mui/material'
import { Select as SelectMUI } from '@mui/material'
import { ISelectProps, styles } from '.'
import { trans } from '@/shared/utils'
import { IOptionValue } from '@/shared/interfaces/share.interface'
import { commonStyles } from '@/shared/shared.styles'
import { colors } from '@/theme/colors'
import { useRef } from 'react'
import EllipsisTooltip from '../ellipsis-tooltip'
import { Input } from '../input'

export default function Select({
  selectType = 'primary',
  viewer = false,
  ...props
}: ISelectProps) {
  const prevValueRef = useRef<number>(0)
  /**
   * Component gender item menu
   * @param item
   * @returns
   */
  const _renderItemMenu = ({ item }: { item: IOptionValue | undefined }) => {
    if (!item) return ''
    return (
      <Box sx={styles.itemMenu}>
        {item.startIcon && <Box>{item.startIcon}</Box>}

        <EllipsisTooltip
          variant={selectType === 'primary' ? 'c3' : 'c2'}
          title={item.isNotTrans ? item.label : trans(item.label)}
        />
      </Box>
    )
  }

  const handleBlur = (e: React.FocusEvent<any>) => {
    props.onBlur?.()
    const currentValue = props.value?.value

    if (currentValue !== prevValueRef.current) {
      props.onEndEditing?.()
      if (currentValue !== undefined) {
        prevValueRef.current = Number(currentValue)
      }
    }
  }

  if (viewer) {
    const selectedItem = props.data?.find((x) => x.value == props.value?.value)
    const displayValue = selectedItem
      ? selectedItem.isNotTrans
        ? selectedItem.label
        : trans(selectedItem.label)
      : ''

    return (
      <Input
        label={props.label}
        placeholder={props.placeholder}
        value={displayValue}
        msgError={props.msgError}
        viewer={true}
        isRequired={props.isRequired}
      />
    )
  }

  return (
    <FormControl sx={[commonStyles.formControl]} error={!!props.msgError}>
      {props.label && (
        <Box>
          <Typography sx={commonStyles.formLabel} variant="t3">
            {props.label}
          </Typography>
          {props.isRequired && (
            <Typography color={colors.red.main} variant="t3">
              {' *'}
            </Typography>
          )}
        </Box>
      )}
      <SelectMUI
        onBlur={handleBlur}
        disabled={props.disable}
        displayEmpty
        error={!!props.msgError}
        sx={[
          (theme) => styles.select(theme, selectType),
          ...(Array.isArray(props.sx) ? props.sx : props.sx ? [props.sx] : []),
        ]}
        value={props.value?.value ?? ''}
        renderValue={(s) => {
          const valNull = s == null || s == undefined || s === ''
          if (valNull) {
            return (
              <Typography variant="s4" sx={{ color: colors.text.primary }}>
                {props.placeholder || ''}
              </Typography>
            )
          }
          const item = props.data.find((x) => x.value == s)
          if (props.startIcon && props.hideLabel) {
            return <Box sx={styles.startIcon}>{props.startIcon}</Box>
          }

          return <_renderItemMenu item={item} />
        }}
        onChange={(e) => {
          const v = props.data.find((v) => v.value == e.target.value)
          v && props.onChange?.(v)
        }}
        MenuProps={{
          // disableScrollLock: true,
          PaperProps: {
            sx: (theme) => styles.paper(theme, selectType),
          },
        }}
      >
        {props.data.map((item) => (
          <MenuItem
            sx={styles.itemMenu}
            key={String(item.value)}
            value={item.value}
          >
            <_renderItemMenu item={item} />
          </MenuItem>
        ))}
      </SelectMUI>

      {props.msgError && (
        <Typography variant="c4" sx={commonStyles.messageError}>
          {props.msgError}
        </Typography>
      )}
    </FormControl>
  )
}
