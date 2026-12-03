'use client'

import { MouseEvent, useCallback, useEffect, useState } from 'react'
import { useLocale } from 'next-intl'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { trans } from '@/shared/utils'
import { Lang } from '@/i18n/lang'
import { INotification, INotificationFeed } from '.'

export function useNotificationBell() {
  const locale = useLocale()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [feed, setFeed] = useState<INotificationFeed | null>(null)
  const [loading, setLoading] = useState(false)
  const open = Boolean(anchor)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await apiClient.get<
        INotificationFeed,
        IBaseResponse<INotificationFeed>
      >(PathApi.notifications, { params: { page: 1, take: 5 } })
      if (response?.data) setFeed(response.data)
    } catch {
      // apiClient presents request failures through the shared error UI.
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiClient
      .get<INotificationFeed, IBaseResponse<INotificationFeed>>(
        PathApi.notifications,
        { params: { page: 1, take: 5 } },
      )
      .then((response) => {
        if (active && response?.data) setFeed(response.data)
      })
      .catch(() => {
        // apiClient presents request failures through the shared error UI.
      })
    return () => {
      active = false
    }
  }, [])

  const toggle = (event: MouseEvent<HTMLElement>) => {
    if (open) {
      close()
      return
    }
    setAnchor(event.currentTarget)
    if (feed) void load()
  }

  const close = () => setAnchor(null)

  const markRead = async (notification: INotification) => {
    if (notification.isRead) return
    try {
      await apiClient.post(PathApi.notificationRead(notification.id))
      setFeed((current) =>
        current
          ? {
              ...current,
              unreadCount: Math.max(0, current.unreadCount - 1),
              items: {
                ...current.items,
                data: current.items.data.map((item) =>
                  item.id === notification.id
                    ? { ...item, isRead: true }
                    : item,
                ),
              },
            }
          : current,
      )
    } catch {
      // apiClient presents request failures through the shared error UI.
    }
  }

  const renderMessage = (notification: INotification): string => {
    if (notification.type === 'order_placed') {
      const orderId = notification.payload.orderId
      const total = notification.payload.total
      const localizedTotal =
        typeof total === 'number'
          ? new Intl.NumberFormat(locale, {
              style: 'currency',
              currency: 'VND',
              maximumFractionDigits: 0,
            }).format(total)
          : ''
      return trans(Lang.notifications.order_placed, [
        typeof orderId === 'string' ? orderId.slice(0, 8) : '',
        localizedTotal,
      ])
    }
    if (notification.type === 'order_confirmed') {
      const orderId = notification.payload.orderId
      return trans(Lang.notifications.order_confirmed, [
        typeof orderId === 'string' ? orderId.slice(0, 8) : '',
      ])
    }
    return notification.type
  }

  return {
    anchor,
    open,
    feed,
    loading,
    locale,
    toggle,
    close,
    markRead,
    renderMessage,
  }
}
