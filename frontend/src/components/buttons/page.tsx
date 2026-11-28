/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Button as ButtonMUI, Tooltip } from '@mui/material'
import { IButtonProps, styles } from '.'
import { mergeSx } from '@/shared/shared.styles'
import EllipsisTooltip from '../ellipsis-tooltip'

export default function Button({
  type = 'primary',
  size = 'medium',
  ...props
}: IButtonProps) {
  const {
    onClick,
    onMouseDown,
    hoverTooltip,
    children,
    disabled,
    startIcon,
    endIcon,
    sx,
  } = props
  return (
    <Tooltip title={hoverTooltip} placement="top" arrow>
      <ButtonMUI
        sx={mergeSx(styles.getButtonSx(type, size), sx)}
        disabled={disabled}
        onClick={onClick}
        onMouseDown={onMouseDown}
        startIcon={startIcon}
        endIcon={endIcon}
      >
        {typeof children === 'string' ? (
          <EllipsisTooltip
            variant={props.variant ?? 'h5'}
            sx={props.sxTitle}
            title={children}
          />
        ) : (
          children
        )}
      </ButtonMUI>
    </Tooltip>
  )
}
