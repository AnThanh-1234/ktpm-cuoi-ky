/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import SiteError from '@/components/site-error'
import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import ExclamationMarkIcon from '@/components/icons/exclamation-mark'
export default function InternalServerError() {
  return (
    <SiteError
      icon={ExclamationMarkIcon}
      code={'500'}
      title={trans(Lang.message.MSE00016)}
      description={trans(Lang.message.MSE00098)}
    />
  )
}
