/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { useState } from 'react'
import { Lang } from '@/i18n/lang'
import { apiAuthClient } from '@/shared/api-client'
import { PathAuthApi } from '@/shared/constants'
import {
  FieldErrorMapper,
  handleUnprocessableErrors,
} from '@/shared/error-handler'
import { hideLoading, setDataLogged, showLoading } from '@/shared/shared.slice'
import { IBaseResponse, IToken } from '@/shared/interfaces/api.interface'
import { scrollToError, trans } from '@/shared/utils'
import { pushScreen } from '@/shared/utils.router'
import { isEmail, isPassword, isRequired } from '@/shared/validation'
import { routes } from '@/app/routes'
import { useAppDispatch } from '@/stores/hooks'
import { IRegisterState } from '.'

type Field = 'name' | 'email' | 'password' | 'confirmPassword'

const initialState: IRegisterState = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  errorName: '',
  errorEmail: '',
  errorPassword: '',
  errorConfirmPassword: '',
}

/** Label shown inside messages, keyed like the BE `items` ({0} placeholders). */
const label = (f: Field) =>
  trans(
    {
      name: Lang.register.full_name,
      email: Lang.register.email,
      password: Lang.register.password,
      confirmPassword: Lang.register.confirm_password,
    }[f],
  )

export function useRegister() {
  const dispatch = useAppDispatch()
  const [state, setState] = useState<IRegisterState>(initialState)

  const setField = (field: Field, value: string) =>
    setState((prev) => ({
      ...prev,
      [field]: value,
      [`error${field[0].toUpperCase()}${field.slice(1)}`]: '',
    }))

  const setError = (field: Field) => (msg: string) =>
    setState((prev) => ({
      ...prev,
      [`error${field[0].toUpperCase()}${field.slice(1)}`]: msg,
    }))

  /** Validate a single field and show its error. Returns the message ('' = valid). */
  const validate = (field: Field, current: IRegisterState = state): string => {
    let error = ''
    const value = current[field]

    if (!isRequired(value)) {
      error = trans(Lang.message.MSE00001, [label(field)])
    } else if (field === 'email' && !isEmail(value)) {
      error = trans(Lang.message.MSE00032, [label(field)])
    } else if (field === 'password' && !isPassword(value)) {
      error = trans(Lang.message.MSE00009)
    } else if (field === 'confirmPassword' && value !== current.password) {
      error = trans(Lang.message.MSE00008, [
        label('confirmPassword'),
        label('password'),
      ])
    }

    setError(field)(error)
    return error
  }

  const checkValidateAll = () => {
    const fields: Field[] = ['name', 'email', 'password', 'confirmPassword']
    // Validate all (no short-circuit) so every field shows its error at once.
    return fields.map((f) => validate(f)).every((e) => !e)
  }

  const enableButton = Boolean(
    state.name && state.email && state.password && state.confirmPassword,
  )

  /**
   * Submit register. Client-side checks first; then BE 422 field errors
   * (name/email/password/confirmPassword) are mapped back onto the form.
   */
  const submitRegister = async () => {
    if (!checkValidateAll()) {
      scrollToError()
      return
    }

    dispatch(showLoading())
    try {
      const res = await apiAuthClient.post<IToken, IBaseResponse<IToken>>(
        PathAuthApi.register,
        {
          name: state.name,
          email: state.email,
          password: state.password,
          confirmPassword: state.confirmPassword,
        },
      )
      if (!res.data) return
      dispatch(setDataLogged(res.data))
      pushScreen(routes.home.path, { locale: res.data.user?.language })
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const fieldMap: FieldErrorMapper = {
          name: { setter: setError('name'), labels: [label('name')] },
          email: { setter: setError('email'), labels: [label('email')] },
          password: {
            setter: setError('password'),
            labels: [label('password')],
          },
          confirmPassword: {
            setter: setError('confirmPassword'),
            labels: [label('confirmPassword'), label('password')],
          },
        }
        await handleUnprocessableErrors(e, fieldMap, dispatch)
      }
    } finally {
      setTimeout(() => dispatch(hideLoading()), 100)
      scrollToError()
    }
  }

  return { state, enableButton, setField, validate, submitRegister }
}
