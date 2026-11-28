/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { toast, ToastContainer } from 'react-toastify'
import { pxToRem } from '@/shared/utils'

import SuccessIcon from '@/components/icons/success'
import ErrorIcon from '@/components/icons/warning'

export default function Toast() {
  return (
    <ToastContainer
      autoClose={2000}
      position="top-right"
      pauseOnHover
      theme="light"
    />
  )
}

export const toastSuccess = (message: string) => {
  toast.success(message, {
    icon: <SuccessIcon style={{ width: pxToRem(25), height: pxToRem(25) }} />,
  })
}

export const toastError = (message: string) => {
  toast.error(message, {
    icon: <ErrorIcon style={{ width: pxToRem(25), height: pxToRem(25) }} />,
  })
}
