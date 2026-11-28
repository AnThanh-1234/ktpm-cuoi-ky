/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
export interface ILoginState {
  email: string
  password: string
  errorEmail: string
  errorPassword: string
  errorUserNameAndPassword: string
  isValidData: boolean
  enableButton: boolean
}
