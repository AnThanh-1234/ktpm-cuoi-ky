/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IOptionValue } from '@/shared/interfaces/share.interface'
import { SxProps, Theme } from '@mui/material'

export type SelectType = 'primary' | 'secondary'
export interface ISelectProps {
  loading?: boolean
  sx?: SxProps<Theme>
  label?: string
  isRequired?: boolean
  selectType?: SelectType
  value?: IOptionValue
  data: IOptionValue[]
  startIcon?: React.ReactNode
  hideLabel?: boolean
  disable?: boolean
  msgError?: string
  placeholder?: string
  viewer?: boolean
  onChange?: (value: IOptionValue) => void
  onBlur?: () => void
  onEndEditing?: () => void
}
