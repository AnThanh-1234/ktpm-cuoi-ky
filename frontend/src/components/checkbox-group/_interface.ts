/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { TSize } from '@/shared/types/share.type'
import { SxProps, Theme } from '@mui/material/styles'

export interface ICheckboxOption {
  value: string | number
  label: string
  disabled?: boolean
}

export interface ICheckboxGroupProps {
  label?: string
  value: (string | number)[] // Array of selected values
  options: ICheckboxOption[]
  onChange: (values: (string | number)[]) => void
  required?: boolean
  fullWidth?: boolean
  msgError?: string
  showMsgError?: boolean
  disabled?: boolean
  sx?: SxProps<Theme>
  checkboxGroupSx?: SxProps<Theme>
  requireAtLeastOne?: boolean
  size?: TSize
}
