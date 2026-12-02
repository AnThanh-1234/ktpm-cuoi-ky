/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { Lang } from '@/i18n/lang'
import { apiAuthClient } from '@/shared/api-client'
import { PathAuthApi, REDIRECT } from '@/shared/constants'
import {
  handleUnprocessableErrors,
  FieldErrorMapper,
} from '@/shared/error-handler'
import { setDataLogged } from '@/shared/shared.slice'
import { hideLoading, showLoading } from '@/shared/shared.slice'
import { scrollToError, trans } from '@/shared/utils'
import { ILoginState } from '.'
import { isEmail } from '@/shared/validation'
import { IBaseResponse, IToken } from '@/shared/interfaces/api.interface'
import { useSearchParams } from 'next/navigation'
import { useAppDispatch } from '@/stores/hooks'
import { useState } from 'react'
import { pushScreen } from '@/shared/utils.router'
import { routes } from '@/app/routes'

export function useLogin() {
  const initialState: ILoginState = {
    email: '',
    password: '',
    errorEmail: '',
    errorPassword: '',
    errorUserNameAndPassword: '',
    isValidData: false,
    enableButton: false,
  }

  const dispatch = useAppDispatch()
  const [state, setState] = useState<ILoginState>(initialState)

  const searchParams = useSearchParams()
  const redirectPath = searchParams.get(REDIRECT) || routes.home.path

  const setEmail = (email: string) => {
    setState((prev) => {
      return {
        ...prev,
        email,
        errorEmail: '',
        errorUserNameAndPassword: '',
        enableButton: !!(email && prev.password),
      }
    })
  }
  const setPassword = (password: string) => {
    setState((prev) => {
      return {
        ...prev,
        password,
        errorPassword: '',
        errorUserNameAndPassword: '',
        enableButton: !!(password && prev.email),
      }
    })
  }
  const setErrorEmail = (errorEmail: string) => {
    setState((prev) => ({ ...prev, errorEmail }))
  }
  const setErrorPassword = (errorPassword: string) => {
    setState((prev) => ({ ...prev, errorPassword }))
  }
  const setErrorUserNameAndPassword = (errorUserNameAndPassword: string) => {
    setState((prev) => ({ ...prev, errorUserNameAndPassword }))
  }
  const setIsValidData = (isValidData: boolean) => {
    setState((prev) => ({ ...prev, isValidData }))
  }

  /**
   * Validate email (required + format). Returns the error message, '' when valid.
   */
  const validEmail = () => {
    let error = ''
    const email = state.email
    if (!email) {
      // The Email field is required.
      error = trans(Lang.message.MSE00001, [trans(Lang.login.email)])
      setErrorEmail(error)
      return error
    }

    if (!isEmail(email)) {
      // Please enter the correct Email.
      error = trans(Lang.message.MSE00032, [trans(Lang.login.email)])
      setErrorEmail(error)
      return error
    }

    setErrorEmail('')
    setErrorUserNameAndPassword('')

    return error
  }

  /**
   * Validate password (required). Returns the error message, '' when valid.
   */
  const validPassword = () => {
    let error = ''
    const password = state.password
    if (!password) {
      // The Password field is required.
      error = trans(Lang.message.MSE00001, [trans(Lang.login.password)])
      setErrorPassword(error)
      return error
    }

    setErrorPassword('')
    setErrorUserNameAndPassword('')

    return error
  }

  /**
   * Validate every field.
   */
  const checkValidateAll = () => {
    const errorEmail = validEmail()
    const errorPassword = validPassword()

    const isValidData = !(errorEmail || errorPassword)
    setIsValidData(isValidData)
    return isValidData
  }

  /**
   * Submit login. On a BE 422 the field errors are mapped back onto the form
   * (email / password / emailPassword). Then scroll to the first error field.
   */
  const submitLogin = async () => {
    const valid = checkValidateAll()
    // If the data is invalid, the process will stop and do nothing.
    if (!valid) {
      scrollToError()
      return
    }

    dispatch(showLoading())
    try {
      const res = await apiAuthClient.post<IToken, IBaseResponse<IToken>>(
        PathAuthApi.login,
        { email: state.email, password: state.password },
      )
      if (!res.data) return
      dispatch(setDataLogged(res.data))

      // Go straight to the user's locale so the header locale sync does
      // not replace the route again.
      pushScreen(redirectPath, { locale: res.data.user?.language })
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const fieldMap: FieldErrorMapper = {
          email: { setter: setErrorEmail, labels: [trans(Lang.login.email)] },
          password: {
            setter: setErrorPassword,
            labels: [trans(Lang.login.password)],
          },
          emailPassword: { setter: setErrorUserNameAndPassword },
        }
        await handleUnprocessableErrors(e, fieldMap, dispatch)
      }
    } finally {
      setTimeout(() => dispatch(hideLoading()), 100)
      scrollToError()
    }
  }

  return {
    state,
    setEmail,
    setPassword,
    submitLogin,
    validEmail,
    validPassword,
  }
}
