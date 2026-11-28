'use client'

import React from 'react'
import { pushScreen } from '@/shared/utils.router'
import { Link } from '@/app/routes'

type GuardedLinkProps = React.ComponentProps<typeof Link> & {
  skipGuard?: boolean
  style?: React.CSSProperties
}

const GuardedLink = (props: GuardedLinkProps) => {
  return (
    <Link
      href={props.href}
      onClick={(e) => {
        e.preventDefault()
        pushScreen(props.href.toString())
      }}
      style={props.style}
    >
      {props.children}
    </Link>
  )
}
export default GuardedLink
