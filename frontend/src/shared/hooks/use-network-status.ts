/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Minimal shape we need from a socket service. Defined here instead of
 * importing the concrete `SocketIO` class so this hook stays decoupled
 * from socket.ts (any service exposing the three members below works).
 */
interface ISocketLike {
  onDisconnect: (handler: () => void) => () => void
  onReconnect: (handler: () => void) => () => void
  readonly isRefreshing: boolean
}

interface IUseNetworkStatusOptions {
  /**
   * Optional socket service to track. When provided, `isOffline` also
   * flips true on a real transport-level disconnect (catches captive
   * portals / "fake online" cases where the browser thinks it's online
   * but the server is unreachable).
   */
  socket?: ISocketLike

  /**
   * Fired once when connectivity transitions from offline → online.
   * Use this to refetch state that may have drifted during the outage.
   */
  onOnline?: () => void
}

/**
 * Tracks effective network connectivity by combining two signals:
 *
 *   1. Browser `online` / `offline` events — instant feedback when the
 *      OS reports the network interface is down. Reliable for the
 *      "definitely offline" direction.
 *   2. Socket transport status (optional) — catches the "fake online"
 *      case where `navigator.onLine` is true but the server is
 *      unreachable (captive portal, wifi associated but no IP yet,
 *      router lost WAN, VPN spinning up, etc.).
 *
 * `isOffline` is `true` whenever either signal is offline. `onOnline`
 * fires only when BOTH signals recover, so callers can safely refetch
 * without hitting a half-up network.
 *
 * Socket disconnects that occur during a token refresh are ignored
 * (via `isRefreshing`) so the brief reconnect cycle doesn't cause UI
 * flicker.
 *
 * @param options - Optional socket service and online callback
 * @returns `{ isOffline }`
 */
export function useNetworkStatus(options: IUseNetworkStatusOptions = {}) {
  const { socket, onOnline } = options

  const [browserOffline, setBrowserOffline] = useState(false)
  const [socketDisconnected, setSocketDisconnected] = useState(false)

  const isOffline = browserOffline || socketDisconnected

  // Keep the latest `onOnline` in a ref so we don't re-subscribe socket
  // listeners every render just because the caller passed a fresh
  // callback identity.
  const onOnlineRef = useRef(onOnline)
  useEffect(() => {
    onOnlineRef.current = onOnline
  }, [onOnline])

  // Browser network events. Fires offline immediately on OS-level loss
  // of connectivity; online only flips the browser flag — the real
  // recovery signal is when the socket reconnects (below).
  useEffect(() => {
    const handleOffline = () => setBrowserOffline(true)
    const handleOnline = () => setBrowserOffline(false)

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  // Socket transport events. Skipped entirely when no socket is passed
  // so consumers who only care about browser-level connectivity can
  // still use this hook.
  useEffect(() => {
    if (!socket) return

    const offDisconnect = socket.onDisconnect(() => {
      // Suppress flicker during the token-refresh reconnect cycle.
      if (socket.isRefreshing) return
      setSocketDisconnected(true)
    })
    const offReconnect = socket.onReconnect(() => {
      setSocketDisconnected(false)
    })
    return () => {
      offDisconnect()
      offReconnect()
    }
  }, [socket])

  // Fire `onOnline` once on the offline → online transition. Tracked
  // via ref so the effect doesn't fire on every render — only when
  // `isOffline` actually flips.
  const wasOfflineRef = useRef(isOffline)
  useEffect(() => {
    if (wasOfflineRef.current && !isOffline) {
      onOnlineRef.current?.()
    }
    wasOfflineRef.current = isOffline
  }, [isOffline])

  return { isOffline }
}
