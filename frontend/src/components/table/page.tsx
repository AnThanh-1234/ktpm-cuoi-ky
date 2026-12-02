/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */

import React, { useEffect, useState } from 'react'
import Empty from '../empty'
import { Collapse, TableHead, TableRow } from '@mui/material'
import { Box, Stack } from '@mui/material'
import { Table, TableBody, TableCell, TableContainer } from '@mui/material'
import ArrowIcon from '../icons/arrow-left'
import { styles, DataTableProps, IColumn } from '.'
import { isEven, isPaginate, pxToRem } from '@/shared/utils'
import { Pagination, RecordSummary } from '../pagination'
import EllipsisTooltip from '../ellipsis-tooltip'

export default function DataTable<T>({ data, ...props }: DataTableProps<T>) {
  const rows = isPaginate(data) ? data.data : data

  // Track which row indexes are expanded
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({})

  useEffect(() => {
    if (!props.renderSubRows || !props.defaultExpanded || !rows?.length) return
    setExpandedRows(Object.fromEntries(rows.map((_, i) => [i, true])))
  }, [rows?.length])

  /** Toggle expand/collapse state for the sub-row at the given row index */
  const _toggleRow = (row: T, index: number, isCurrentlyExpanded: boolean) => {
    setExpandedRows((prev) => ({ ...prev, [index]: !prev[index] }))
    if (!isCurrentlyExpanded) {
      props.onExpandRow?.(row, index)
    }
  }
  const _renderHeader = () => {
    return (
      <TableHead>
        <TableRow>
          {props.renderSubRows && (
            <TableCell
              sx={[
                (t) => styles.tableCell(t, pxToRem(20)),
                styles.tableHead,
                (t) => styles.iconCell(t),
              ]}
              align="center"
            />
          )}
          {props.columns.map((e, i) => {
            return (
              <TableCell
                key={i}
                align={e.align ?? 'center'}
                sx={[(t) => styles.tableCell(t, e.width), styles.tableHead]}
              >
                {e.title}
              </TableCell>
            )
          })}
        </TableRow>
      </TableHead>
    )
  }

  const _renderCellContent = (col: IColumn<T>, row: T, index: number) => {
    if (col.render) {
      return col.render(row, index)
    }

    let value: any = null
    if (col.field) {
      value = (col.field as string).split('.').reduce((a: any, k: string) => {
        if (a == null) return null
        return a[k]
      }, row as any)
    }

    // If using ReactNode → render directly
    if (React.isValidElement(value)) {
      return value
    }

    // return <Typography variant="c2">{value ?? '-'}</Typography>
    const text =
      value != null && (typeof value === 'string' ? value.length > 0 : true)
        ? String(value)
        : '—'
    return (
      <Box justifyContent={col.align || 'center'} display="flex">
        <EllipsisTooltip variant="c2" title={text} />
      </Box>
    )
  }

  const _renderBody = () => {
    return (
      <TableBody>
        {rows?.map((row, index) => {
          const isExpanded = !!expandedRows[index]
          const hasSubRows = !!props.renderSubRows
          return (
            <React.Fragment key={index}>
              {/* ── Main row ── */}
              <TableRow
                onClick={
                  hasSubRows
                    ? () => _toggleRow(row, index, isExpanded)
                    : props.onRowClick
                      ? () => props.onRowClick!(row, index)
                      : undefined
                }
                sx={
                  props.onRowClick
                    ? styles.clickableRow
                    : hasSubRows
                      ? { cursor: 'pointer' }
                      : undefined
                }
              >
                {hasSubRows && (
                  <TableCell
                    align="center"
                    sx={[
                      (theme) => styles.tableCell(theme, pxToRem(20)),
                      styles.tableRow,
                      isEven(index) && styles.tableRowOdd,
                      (theme) => styles.iconCell(theme),
                    ]}
                  >
                    <Box sx={(theme) => styles.icon(theme, isExpanded)}>
                      <ArrowIcon fillColor="#555555" />
                    </Box>
                  </TableCell>
                )}
                {props.columns.map((col, i) => (
                  <TableCell
                    key={i}
                    align={col.align ?? 'center'}
                    sx={[
                      (theme) => styles.tableCell(theme, col.width),
                      styles.tableRow,
                      isEven(index) && styles.tableRowOdd,
                    ]}
                  >
                    {_renderCellContent(col, row, index)}
                  </TableCell>
                ))}
              </TableRow>

              {/* ── Sub-rows (children) ── */}
              {hasSubRows && (
                <TableRow>
                  <TableCell
                    colSpan={props.columns.length + 1}
                    sx={(theme) => styles.subRowCell(theme, isExpanded)}
                  >
                    {/* unmountOnExit: collapsing a row discards its sub-rows,
                        so reopening it starts from their initial state.
                        onExited fires once the row has finished closing, so
                        dropping its data is never visible mid-animation. */}
                    <Collapse
                      in={isExpanded}
                      unmountOnExit
                      onExited={() => props.onCollapseRow?.(row, index)}
                    >
                      {props.renderSubRows!(row, index)}
                    </Collapse>
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          )
        })}
      </TableBody>
    )
  }

  return (
    <Stack gap={pxToRem(15)}>
      {isPaginate(data) && <RecordSummary pageInfo={data} />}
      {/* ===== TABLE ===== */}
      <Box sx={styles.wrapper}>
        {rows?.length ? (
          <TableContainer sx={{ overflow: 'visible' }}>
            <Table sx={(theme) => styles.table(theme, props.minWidth)}>
              {_renderHeader()}
              {_renderBody()}
            </Table>
          </TableContainer>
        ) : (
          <Empty />
        )}
      </Box>

      {/* ===== PAGINATION ===== */}
      {isPaginate(data) && data.totalPage > 1 && (
        <Pagination
          page={data.page}
          pageInfo={data}
          onChange={(_, page) => props.onPageChange?.(page)}
        />
      )}
    </Stack>
  )
}
