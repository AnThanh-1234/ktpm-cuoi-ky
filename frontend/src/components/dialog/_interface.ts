/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
import { IDialog } from '@/shared/interfaces/share.interface'

export interface IDialogProps {
  dialog: IDialog | null
  onClose: () => void
}
