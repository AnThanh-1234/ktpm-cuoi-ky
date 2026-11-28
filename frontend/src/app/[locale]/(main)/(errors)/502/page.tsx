/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import SiteError from '@/components/site-error'
import Code502Icon from '@/components/icons/code-502'

export default function BadGateway() {
  return (
    <SiteError
      icon={Code502Icon}
      code={'502'}
      title={trans(Lang.message.MSE00099)}
      description={trans(Lang.message.MSE00100)}
    />
  )
}
