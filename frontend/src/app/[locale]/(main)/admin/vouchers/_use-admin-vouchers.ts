'use client'

import axios from 'axios'
import { useCallback, useEffect, useState } from 'react'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { extractErrorMessage } from '@/shared/error-handler'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { PathApi } from '@/shared/constants'
import apiClient from '@/shared/api-client'
import { Role, TypeDialog } from '@/shared/shared.enum'
import {
  hideLoading,
  showDialog,
  showLoading,
  showSnackBar,
} from '@/shared/shared.slice'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { IVoucher, IVoucherForm } from '.'

export const EMPTY_FORM: IVoucherForm = {
  code: '',
  kind: 'Fixed',
  value: '',
  minimumSubtotal: '0',
  expiresAt: '',
  freeShipping: false,
  isActive: true,
  editing: false,
}

const toForm = (v: IVoucher): IVoucherForm => ({
  code: v.code,
  kind: v.kind,
  value: String(v.value),
  minimumSubtotal: String(v.minimumSubtotal),
  expiresAt: v.expiresAt ? v.expiresAt.slice(0, 10) : '',
  freeShipping: v.freeShipping,
  isActive: v.isActive,
  editing: true,
})

export function useAdminVouchers() {
  const dispatch = useAppDispatch()
  const guard = useRequireRole([Role.ADMIN])
  const [items, setItems] = useState<IVoucher[]>([])
  const [form, setForm] = useState<IVoucherForm | null>(null)
  const [fieldError, setFieldError] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    try {
      const res = await apiClient.get<IVoucher[], IBaseResponse<IVoucher[]>>(
        PathApi.adminVouchers,
        { skipCancel: true },
      )
      setItems(res?.data ?? [])
    } catch {
      // apiClient presents the shared API error dialog.
    }
  }, [])

  useEffect(() => {
    if (guard.allowed) void load()
  }, [guard.allowed, load])

  const showError = (error: unknown) => {
    if (axios.isAxiosError(error)) {
      dispatch(
        showDialog({
          description: extractErrorMessage(error),
          type: TypeDialog.ERROR,
        }),
      )
    }
  }

  const openCreate = () => {
    setFieldError({})
    setForm({ ...EMPTY_FORM })
  }
  const openEdit = (v: IVoucher) => {
    setFieldError({})
    setForm(toForm(v))
  }
  const closeForm = () => setForm(null)
  const patch = (changes: Partial<IVoucherForm>) =>
    setForm((f) => (f ? { ...f, ...changes } : f))

  const save = async () => {
    if (!form) return
    const body = {
      kind: form.kind,
      value: Number(form.value || 0),
      minimumSubtotal: Number(form.minimumSubtotal || 0),
      expiresAt: form.expiresAt
        ? new Date(`${form.expiresAt}T23:59:59`).toISOString()
        : null,
      freeShipping: form.freeShipping,
      isActive: form.isActive,
    }
    dispatch(showLoading())
    try {
      const res = form.editing
        ? await apiClient.put<unknown, IBaseResponse>(
            PathApi.adminVoucher(form.code),
            body,
            { skipHandleForbidden: true },
          )
        : await apiClient.post<unknown, IBaseResponse>(
            PathApi.adminVouchers,
            { code: form.code.trim().toUpperCase(), ...body },
            { skipHandleForbidden: true },
          )
      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      setForm(null)
      await load()
    } catch (error) {
      showError(error)
    } finally {
      dispatch(hideLoading())
    }
  }

  const remove = async (v: IVoucher) => {
    dispatch(showLoading())
    try {
      const res = await apiClient.delete<unknown, IBaseResponse>(
        PathApi.adminVoucher(v.code),
        { skipHandleForbidden: true },
      )
      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      await load()
    } catch (error) {
      showError(error)
    } finally {
      dispatch(hideLoading())
    }
  }

  const confirmDelete = (v: IVoucher) =>
    dispatch(
      showDialog({
        type: TypeDialog.CONFIRM,
        description: trans(Lang.admin_vouchers.confirm_delete, [v.code]),
        textLeft: trans(Lang.admin_vouchers.delete),
        textRight: trans(Lang.common.cancel),
        onLeft: () => remove(v),
      }),
    )

  return {
    guard,
    items,
    form,
    fieldError,
    setFieldError,
    openCreate,
    openEdit,
    closeForm,
    patch,
    save,
    confirmDelete,
  }
}
