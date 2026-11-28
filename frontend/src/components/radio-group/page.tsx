/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import {
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup as RadioGroupMUI,
  Stack,
  Typography,
} from '@mui/material'
import { IRadioGroupProps, styles } from '.'
import { pxToRem, trans } from '@/shared/utils'
import CheckedIcon from '@/components/icons/radio-checked'
import UnCheckIcon from '@/components/icons/radio-unchecked'
import { mergeSx } from '@/shared/shared.styles'

export default function RadioGroup(props: IRadioGroupProps) {
  const ICON_SIZE = pxToRem(props.size ?? 10)
  return (
    <FormControl sx={styles.formControl}>
      {props.label && <FormLabel>{props.label}</FormLabel>}
      <FormControl>
        <RadioGroupMUI
          row
          name={props.label}
          value={props.value?.value ?? ''}
          onChange={(e) => {
            const v = props.data.find((v) => v.value == e.target.value)
            v && props.onChange?.(v)
          }}
          sx={mergeSx(styles.radioGroup, props.sx)}
        >
          {props.data.map((e) => {
            return (
              <Stack key={e.value} sx={styles.radioItemWrapper}>
                <FormControlLabel
                  key={e.value}
                  value={e.value}
                  sx={styles.radioItem}
                  control={
                    <Radio
                      icon={
                        <UnCheckIcon width={ICON_SIZE} height={ICON_SIZE} />
                      }
                      checkedIcon={
                        <CheckedIcon width={ICON_SIZE} height={ICON_SIZE} />
                      }
                      disableRipple
                      sx={styles.p0}
                    />
                  }
                  label={
                    <Typography
                      variant={
                        (e.variantLabel || props.variantLabel || 'c3') as any
                      }
                    >
                      {e.isNotTrans ? e.label : trans(e.label)}
                    </Typography>
                  }
                />
                {e.isInput && <>{props.renderExtra?.(e)}</>}
              </Stack>
            )
          })}
        </RadioGroupMUI>
      </FormControl>
    </FormControl>
  )
}
