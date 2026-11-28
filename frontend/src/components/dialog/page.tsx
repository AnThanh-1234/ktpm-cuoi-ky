/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Card, Dialog as DialogMUI } from '@mui/material'
import { pxToRem, trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import { TypeDialog } from '@/shared/shared.enum'
import { commonStyles, dialogStyles } from '@/shared/shared.styles'
import { Button } from '../buttons'
import { colors } from '@/theme/colors'
import { IDialogProps, styles } from '.'
import { useFullscreenContainer } from '@/shared/hooks/use-fullscreen-container'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import CloseIcon from '@/components/icons/close-dialog'

export default function Dialog(props: IDialogProps | null) {
  const container = useFullscreenContainer()
  const dialog = props?.dialog
  if (!dialog) {
    return <></>
  }

  /**
   * Get dialog icon colors based on iconType
   * Maps icon types ('primary', 'danger', 'warning') to corresponding dialog colors
   * @param iconType - The icon type
   * @returns Object with color, borderColor, and iconCloseColor properties
   */
  const getDialogIconColors = (iconType?: 'primary' | 'danger' | 'warning') => {
    const colorMap = {
      primary: {
        color: colors.primary.main,
        borderColor: colors.primary.main,
        iconCloseColor: colors.text.white,
      },
      danger: {
        color: colors.danger.main,
        borderColor: colors.danger.main,
        iconCloseColor: '#fff',
      },
      warning: {
        color: colors.warning.main,
        borderColor: colors.warning.main,
        iconCloseColor: '#fff',
      },
    }

    return iconType ? colorMap[iconType] : {}
  }

  let title: string = ''
  let color: string = ''
  let hideRight: boolean = false
  let borderColor
  let iconCloseColor

  // Apply icon type colors if provided
  if (dialog?.iconType) {
    const iconColors = getDialogIconColors(dialog.iconType) as any
    color = iconColors.color || ''
    borderColor = iconColors.borderColor
    iconCloseColor = iconColors.iconCloseColor
  }

  switch (dialog?.type) {
    case TypeDialog.ERROR:
      title = trans(Lang.common.error)
      color = color || colors.error.main
      iconCloseColor = iconCloseColor || '#FFF'
      borderColor = borderColor || colors.error.main
      hideRight = true
      break
    case TypeDialog.WARNING:
      title = trans(Lang.common.error)
      color = color || colors.warning.main
      iconCloseColor = iconCloseColor || '#FFF'
      borderColor = borderColor || colors.warning.main
      break
    case TypeDialog.CONFIRM:
      title = trans(Lang.common.confirm)
      break
    case TypeDialog.NOTIFICATION:
      title = trans(Lang.common.notification)
      hideRight = true
      break
  }

  const renderDescription = () => {
    let desc = dialog.useTrans
      ? trans(dialog.description as string)
      : dialog.description

    // Auto capitalize first letter
    if (desc && desc.length > 0) {
      desc = desc.charAt(0).toUpperCase() + desc.slice(1)
    }

    return desc.split('\n').map((line, i) => (
      <span key={i}>
        {line
          .split(/(\*.*?\*)/g)
          .map((part, j) =>
            part.startsWith('*') && part.endsWith('*') ? (
              <strong key={j}>{part.slice(1, -1)}</strong>
            ) : (
              part
            ),
          )}
        <br />
      </span>
    ))
  }

  return (
    <DialogMUI
      sx={[
        commonStyles.backdrop,
        dialogStyles.paper,
        dialogStyles.paperDialog,
        { '& .MuiDialog-paper': { borderColor } },
        { '& .MuiDialog-paper': { borderColor: props.dialog?.borderColor } },
      ]}
      open={dialog != null}
      container={container}
      PaperProps={{ sx: commonStyles.cardVisible }}
    >
      {dialog && (
        <Card sx={[commonStyles.cardVisible, { border: 'none' }]}>
          <DialogTitle
            variant="s4"
            color={dialog?.color ?? color}
            sx={dialogStyles.dialogTitle}
            textAlign={dialog.titleAlign || 'center'}
            alignContent={dialog.titleAlign}
          >
            {dialog.titleAlign === 'center' && !dialog.hideTitle ? (
              <>
                <Box
                  sx={[
                    styles.titleCenterStyle,
                    { textAlign: dialog.titleAlign },
                  ]}
                >
                  {dialog.title || title}
                </Box>

                <Box sx={styles.hiddenTitle}>{dialog.title || title}</Box>
              </>
            ) : (
              <>{!dialog.hideTitle && (dialog.title || title)}</>
            )}

            <Box
              onClick={() => {
                if (dialog.closeAsLeftAction) {
                  dialog.onLeft?.()
                } else {
                  dialog.onClose?.()
                }
                props.onClose()
              }}
              sx={[
                dialogStyles.closeButton,
                { background: props.dialog?.borderColor || borderColor },
              ]}
            >
              <CloseIcon
                fillColor={props.dialog?.iconCloseColor || iconCloseColor}
              />
            </Box>
          </DialogTitle>
          <DialogContent sx={[dialogStyles.content, styles.content]}>
            <DialogContentText textAlign={dialog.descriptionAlign}>
              {dialog.renderContent?.() ?? renderDescription()}
            </DialogContentText>
            <Box sx={[styles.actionsCenter]}>
              {/* Currently, the situation is reversed 
              because the client changed the design. */}

              {/* Left button */}
              {!hideRight && (
                <Button
                  disabled={dialog.buttonRightDisable || false}
                  sx={styles.rightBtn}
                  type={dialog?.typeButtonRight ?? 'ghost'}
                  onClick={() => {
                    props.onClose()
                    dialog.onRight?.()
                  }}
                >
                  {dialog.textRight || 'Cancel'}
                </Button>
              )}

              {/* Right button */}
              <Button
                disabled={dialog.buttonLeftDisable || false}
                sx={[
                  styles.leftBtn,
                  hideRight
                    ? { width: pxToRem(dialog.widthLeftButton ?? 208) }
                    : {},
                ]}
                type={
                  dialog?.typeButtonLeft ??
                  (dialog?.type === TypeDialog.ERROR ? 'danger' : 'primary')
                }
                onClick={() => {
                  props.onClose()
                  dialog.onLeft?.()
                }}
              >
                {dialog.textLeft || 'OK'}
              </Button>
            </Box>
          </DialogContent>
        </Card>
      )}
    </DialogMUI>
  )
}
