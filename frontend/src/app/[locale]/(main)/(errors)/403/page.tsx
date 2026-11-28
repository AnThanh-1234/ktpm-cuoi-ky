/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import SiteError from '@/components/site-error'
import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import BlockIcon from '@/components/icons/block'

export default function Forbidden() {
  return (
    <SiteError
      icon={BlockIcon}
      code={'403'}
      title={trans(Lang.message.MSE00101)}
      description={trans(Lang.message.MSE00102)}
    />
  )
}
