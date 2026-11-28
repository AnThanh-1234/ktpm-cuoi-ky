/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import SiteError from '@/components/site-error'
import Code404Icon from '@/components/icons/code-404'

export default function NotFound() {
  return (
    <SiteError
      icon={Code404Icon}
      code={'404'}
      title={trans(Lang.message.MSE00103)}
      description={trans(Lang.message.MSE00104)}
    />
  )
}
