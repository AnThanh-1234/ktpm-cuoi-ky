'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Chip,
  CircularProgress,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import { useFormatter } from 'next-intl'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { Role } from '@/shared/shared.enum'
import { trans } from '@/shared/utils'
import { useAppSelector } from '@/stores/hooks'

interface Voucher {
  voucher: {
    code: string
    kind: 'None' | 'Fixed' | 'Percentage'
    value: number | string
    minimumSubtotal: number | string
    expiresAt: string | null
    freeShipping: boolean
    isActive: boolean
  }
  claimedAt: string | null
  usedAt: string | null
  status: string
}
type Category = 'all' | 'items' | 'shipping' | 'saved'
const categories: Category[] = ['all', 'items', 'shipping', 'saved']
const statusLabels: Record<string, string> = {
  available: Lang.wallet.available,
  reserved: Lang.wallet.reserved,
  saved: Lang.wallet.saved_status,
  expired: Lang.wallet.expired,
  disabled: Lang.wallet.disabled,
  used: Lang.wallet.used,
}
const requestOptions = {
  skipCancel: true,
  skipHandleBadRequest: true,
  skipHandleNotFound: true,
  skipHandleServerError: true,
  skipHandleTimeout: true,
}

export default function VouchersPage() {
  const guard = useRequireRole([Role.CUSTOMER])
  const customerId = useAppSelector((state) => state.shared.userInfo?.id)
  if (!guard.ready || !guard.allowed || !customerId) return null
  return <VoucherWallet key={customerId} />
}

function VoucherWallet() {
  const format = useFormatter()
  const money = (amount: number | string) =>
    format.number(Number(amount), { style: 'currency', currency: 'VND' })
  const [category, setCategory] = useState<Category>('all')
  const [catalogue, setCatalogue] = useState<Voucher[]>([])
  const [saved, setSaved] = useState<Voucher[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const [claiming, setClaiming] = useState<string>()
  const [attempt, setAttempt] = useState(0)
  const claimInFlight = useRef(false)
  const showSaved = category === 'saved'

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const response = await apiClient.get<Voucher[]>(
          showSaved ? PathApi.savedVouchers : PathApi.customerVouchers,
          requestOptions,
        )
        if (!Array.isArray(response?.data))
          throw new Error('Invalid voucher list')
        if (active) (showSaved ? setSaved : setCatalogue)(response.data)
      } catch {
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [showSaved, attempt])

  const claim = async (code: string) => {
    if (claimInFlight.current) return
    claimInFlight.current = true
    setClaiming(code)
    setSuccess(false)
    setError(false)
    try {
      const response = await apiClient.post<Voucher>(
        PathApi.claimVoucher,
        { code },
        requestOptions,
      )
      const received = response?.data
      if (!received?.claimedAt || received.voucher.code !== code)
        throw new Error('Invalid claim response')
      setCatalogue((list) =>
        list.map((item) => (item.voucher.code === code ? received : item)),
      )
      setSuccess(true)
    } catch {
      setError(true)
    } finally {
      claimInFlight.current = false
      setClaiming(undefined)
    }
  }

  const items = (showSaved ? saved : catalogue).filter(({ voucher }) =>
    category === 'items'
      ? voucher.kind !== 'None'
      : category === 'shipping'
        ? voucher.freeShipping
        : true,
  )

  return (
    <PageLayout title={trans(Lang.wallet.title)}>
      <Stack gap={2}>
        <Tabs
          value={category}
          variant="scrollable"
          aria-label={trans(Lang.wallet.title)}
          onChange={(_, value: Category) => {
            setCategory(value)
            setSuccess(false)
          }}
        >
          {categories.map((value) => (
            <Tab
              key={value}
              value={value}
              label={trans(Lang.wallet[value])}
              id={`wallet-tab-${value}`}
              aria-controls={`wallet-panel-${value}`}
              disabled={!!claiming}
            />
          ))}
        </Tabs>
        {error && (
          <Alert
            severity="error"
            action={
              <Button onClick={() => setAttempt((value) => value + 1)}>
                {trans(Lang.cart.retry)}
              </Button>
            }
          >
            {trans(Lang.wallet.error)}
          </Alert>
        )}
        {success && (
          <Alert severity="success">{trans(Lang.wallet.claimed)}</Alert>
        )}
        <Stack
          gap={2}
          role="tabpanel"
          id={`wallet-panel-${category}`}
          aria-labelledby={`wallet-tab-${category}`}
        >
          {loading && (
            <CircularProgress
              size={28}
              aria-label={trans(Lang.wallet.loading)}
            />
          )}
          {!loading && !error && !items.length && (
            <Typography>{trans(Lang.wallet.empty)}</Typography>
          )}
          {!loading &&
            items.map(({ voucher, status }) => (
              <Card key={voucher.code} sx={{ p: 2, overflowWrap: 'anywhere' }}>
                <Stack gap={1}>
                  <Typography variant="h6">{voucher.code}</Typography>
                  <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
                    {voucher.kind !== 'None' && (
                      <Chip
                        label={
                          voucher.kind === 'Percentage'
                            ? format.number(Number(voucher.value) / 100, {
                                style: 'percent',
                              })
                            : money(voucher.value)
                        }
                      />
                    )}
                    {voucher.freeShipping && (
                      <Chip label={trans(Lang.wallet.shipping)} />
                    )}
                    {statusLabels[status] && (
                      <Chip label={trans(statusLabels[status])} />
                    )}
                  </Stack>
                  <Typography>
                    {trans(Lang.wallet.minimum)}:{' '}
                    {money(voucher.minimumSubtotal)}
                  </Typography>
                  <Typography>
                    {trans(Lang.wallet.expires)}:{' '}
                    {voucher.expiresAt
                      ? format.dateTime(new Date(voucher.expiresAt))
                      : trans(Lang.wallet.no_expiry)}
                  </Typography>
                  {status === 'available' && (
                    <Button
                      variant="contained"
                      sx={{ alignSelf: 'start' }}
                      loading={claiming === voucher.code}
                      disabled={!!claiming}
                      onClick={() => void claim(voucher.code)}
                    >
                      {trans(Lang.wallet.claim)}
                    </Button>
                  )}
                </Stack>
              </Card>
            ))}
        </Stack>
      </Stack>
    </PageLayout>
  )
}
