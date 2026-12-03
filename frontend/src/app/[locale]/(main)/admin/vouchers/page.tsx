'use client'

import {
  Box,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  TextField,
} from '@mui/material'
import { Button } from '@/components/buttons'
import { Input } from '@/components/input'
import { PageLayout } from '@/components/page-layout'
import DataTable, { IColumn } from '@/components/table'
import { Lang } from '@/i18n/lang'
import { formatMoney, trans } from '@/shared/utils'
import { IVoucher, VoucherKind, styles, useAdminVouchers } from '.'

const KINDS: { value: VoucherKind; label: string }[] = [
  { value: 'Fixed', label: Lang.admin_vouchers.kind_fixed },
  { value: 'Percentage', label: Lang.admin_vouchers.kind_percentage },
  { value: 'None', label: Lang.admin_vouchers.kind_none },
]

export default function AdminVouchers() {
  const admin = useAdminVouchers()

  if (!admin.guard.ready || !admin.guard.allowed) return null

  const kindLabel = (v: IVoucher) =>
    trans(KINDS.find((k) => k.value === v.kind)?.label ?? '')

  const columns: IColumn<IVoucher>[] = [
    {
      title: trans(Lang.admin_vouchers.col_code),
      field: 'code',
      align: 'left',
    },
    {
      title: trans(Lang.admin_vouchers.col_kind),
      render: (v) =>
        v.freeShipping
          ? `${kindLabel(v)} + ${trans(Lang.admin_vouchers.free_shipping)}`
          : kindLabel(v),
      align: 'left',
    },
    {
      title: trans(Lang.admin_vouchers.col_value),
      render: (v) =>
        v.kind === 'Percentage'
          ? `${v.value}%`
          : v.kind === 'Fixed'
            ? formatMoney(v.value)
            : '—',
    },
    {
      title: trans(Lang.admin_vouchers.col_min),
      render: (v) => formatMoney(v.minimumSubtotal),
    },
    {
      title: trans(Lang.admin_vouchers.col_expires),
      render: (v) =>
        v.expiresAt
          ? new Date(v.expiresAt).toLocaleDateString()
          : trans(Lang.admin_vouchers.no_expiry),
    },
    {
      title: trans(Lang.admin_vouchers.col_status),
      render: (v) => (
        <Chip
          size="small"
          sx={styles.statusChip}
          color={v.isActive ? 'success' : 'default'}
          label={trans(
            v.isActive
              ? Lang.admin_vouchers.active
              : Lang.admin_vouchers.inactive,
          )}
        />
      ),
    },
    {
      title: trans(Lang.admin_vouchers.col_action),
      render: (v) => (
        <Box sx={styles.actions}>
          <Button
            size="small"
            type="secondary"
            sx={styles.actionButton}
            onClick={() => admin.openEdit(v)}
          >
            {trans(Lang.admin_vouchers.edit)}
          </Button>
          <Button
            size="small"
            type="danger"
            sx={styles.actionButton}
            onClick={() => admin.confirmDelete(v)}
          >
            {trans(Lang.admin_vouchers.delete)}
          </Button>
        </Box>
      ),
    },
  ]

  const form = admin.form

  return (
    <PageLayout
      title={trans(Lang.admin_vouchers.name)}
      subTitle={trans(Lang.admin_vouchers.subtitle)}
    >
      <Box sx={styles.container}>
        <Box sx={styles.toolbar}>
          <Button size="small" onClick={admin.openCreate}>
            {trans(Lang.admin_vouchers.create)}
          </Button>
        </Box>
        <DataTable<IVoucher> columns={columns} data={admin.items} />
      </Box>

      <Dialog open={!!form} onClose={admin.closeForm} fullWidth maxWidth="xs">
        {form && (
          <>
            <DialogTitle>
              {form.editing
                ? trans(Lang.admin_vouchers.form_edit, [form.code])
                : trans(Lang.admin_vouchers.form_create)}
            </DialogTitle>
            <DialogContent>
              <Box sx={styles.form}>
                <Input
                  name="code"
                  label={trans(Lang.admin_vouchers.field_code)}
                  value={form.code}
                  maxLength={50}
                  viewer={form.editing}
                  onChange={(code) => admin.patch({ code })}
                />
                <TextField
                  select
                  size="small"
                  label={trans(Lang.admin_vouchers.field_kind)}
                  value={form.kind}
                  onChange={(e) =>
                    admin.patch({ kind: e.target.value as VoucherKind })
                  }
                >
                  {KINDS.map((k) => (
                    <MenuItem key={k.value} value={k.value}>
                      {trans(k.label)}
                    </MenuItem>
                  ))}
                </TextField>
                <Input
                  name="value"
                  type="number"
                  isRequired={false}
                  label={trans(Lang.admin_vouchers.field_value)}
                  value={form.value}
                  onChange={(value) => admin.patch({ value })}
                />
                <Input
                  name="minimumSubtotal"
                  type="number"
                  isRequired={false}
                  label={trans(Lang.admin_vouchers.field_min)}
                  value={form.minimumSubtotal}
                  onChange={(minimumSubtotal) =>
                    admin.patch({ minimumSubtotal })
                  }
                />
                <TextField
                  type="date"
                  size="small"
                  label={trans(Lang.admin_vouchers.field_expires)}
                  value={form.expiresAt}
                  slotProps={{ inputLabel: { shrink: true } }}
                  onChange={(e) => admin.patch({ expiresAt: e.target.value })}
                />
                <FormControlLabel
                  label={trans(Lang.admin_vouchers.free_shipping)}
                  control={
                    <Checkbox
                      checked={form.freeShipping}
                      onChange={(e) =>
                        admin.patch({ freeShipping: e.target.checked })
                      }
                    />
                  }
                />
                <FormControlLabel
                  label={trans(Lang.admin_vouchers.field_active)}
                  control={
                    <Checkbox
                      checked={form.isActive}
                      onChange={(e) =>
                        admin.patch({ isActive: e.target.checked })
                      }
                    />
                  }
                />
              </Box>
            </DialogContent>
            <DialogActions>
              <Button type="secondary" size="small" onClick={admin.closeForm}>
                {trans(Lang.common.cancel)}
              </Button>
              <Button
                size="small"
                disabled={!form.code.trim()}
                onClick={admin.save}
              >
                {trans(Lang.admin_vouchers.save)}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </PageLayout>
  )
}
