/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { ComponentType, SVGProps } from 'react'
import { QueryParams } from 'next-intl/navigation'

export type TSSRIcon = ComponentType<SVGProps<SVGSVGElement>>
export type TSize = 'large' | 'medium' | 'small'
export type TSearchParamType = 'string' | 'number' | 'option' | 'array'
export type TFormMode = 'create' | 'edit' | 'view' | 'create-season'

/* ----- Router / navigation ----- */
export type THref = string | { pathname: string; query?: QueryParams }
export type TRouterPush = (href: THref, options?: { locale?: string }) => void
/** `locale` navigates straight to that locale (e.g. the user's language after login). */
export type TNavigateOptions = { skipConfirm?: boolean; locale?: string }
export type TPushScreen = (href: THref, options?: TNavigateOptions) => void

/** Dialog copy for leave-confirm dialogs (Lang keys, translated at dialog time). */
export type TLeaveGuardMessage = {
  title?: string
  description?: string
  textLeft?: string
}

/**
 * Mirrors backend `LiveConnectionState`. Values come straight from the
 * `stream-info` endpoint, so keep them in sync with the BE enum.
 */
export type LiveConnectionState =
  'READY' | 'CONNECTED-PREVIEW' | 'ON_AIR' | 'DISCONNECTED' | 'COMPLETED'
