/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, MenuItem, Select } from '@mui/material'
import { FormEvent } from 'react'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { SearchIcon } from './_icons'
import { ISearchBarProps } from './_interface'
import { styles } from './_styles'

/**
 * Storefront Search + Category filter bar hosted inside the global Header.
 * Depends exclusively on props/callbacks (DIP).
 */
export function HeaderSearchBar({
  keyword,
  categoryValue,
  categoryOptions,
  onKeywordChange,
  onCategoryChange,
  onSubmit,
}: ISearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={styles.searchForm}
      role="search"
    >
      <Box
        component="input"
        type="text"
        name="keyword"
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
        placeholder={trans(Lang.header.search_placeholder)}
        aria-label={trans(Lang.catalog.search)}
        maxLength={100}
        sx={styles.searchInput}
      />

      <Box sx={styles.searchDivider} />

      <Select
        size="small"
        value={categoryValue}
        displayEmpty
        onChange={(e) => onCategoryChange(String(e.target.value))}
        sx={styles.categorySelect}
        inputProps={{ 'aria-label': trans(Lang.catalog.category) }}
      >
        {categoryOptions.map((option) => (
          <MenuItem key={String(option.value)} value={String(option.value)}>
            {option.isNotTrans ? option.label : trans(option.label)}
          </MenuItem>
        ))}
      </Select>

      <Box
        component="button"
        type="submit"
        sx={styles.searchSubmitBtn}
        aria-label={trans(Lang.header.search_action)}
      >
        <SearchIcon size={18} />
      </Box>
    </Box>
  )
}
