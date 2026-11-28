/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { IUserInfo } from './share.interface'

/**
 * Base API response (BE `Responsive`): `{ statusCode, message, data }`.
 *
 * `message` is:
 *  - a string on success;
 *  - `{ code, message, param }` for business errors (400/403/404/409);
 *  - `{ field: { code, message, param } }` for validation errors (422);
 *  - `{ token|user: { code, message } }` for auth errors (401).
 */
export interface IBaseResponse<T = unknown> {
  statusCode: number
  data: T | null
  message:
    | string
    | {
        [field: string]: {
          code: string
          message?: string
          param?: string[]
        }
      }
    | null
}

/**
 * API error message structure
 */
export interface IApiErrorMessage {
  code: string
  message?: string
}

export interface IToken {
  accessToken: string
  refreshToken: string
  expiresInRefreshToken: number
  user?: IUserInfo
}
