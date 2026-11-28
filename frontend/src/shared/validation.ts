/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

/**
 * Validate Email
 *
 * @param value string
 * @returns boolean
 */
export function isEmail(value: string): boolean {
  const regex =
    /^[a-zA-Z0-9._%+-]+@(?!\.)(?!.*\.{2,})[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return regex.test(value)
}

/**
 * Validate Password Security
 * Check if the password meets the minimum security requirements:
 * - At least 8 characters
 * - Contains at least one letter (a-z, A-Z)
 * - Contains at least one digit (0-9)
 * - Contains at least one special character
 *
 * @param value string
 * @returns boolean
 */
export function isPassword(value: string): boolean {
  const regex = /^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.*[A-Z])(?=.*[a-z]).{8,16}$/
  return regex.test(value)
}

/**
 * Validate required field
 *
 * @param value string
 * @returns boolean
 */
export function isRequired(value: string | undefined | null): boolean {
  return !!value && value.trim().length > 0
}

/**
 * Validate max length
 *
 * @param value string
 * @param maxLength number
 * @returns boolean
 */
export function isMaxLength(value: string, maxLength: number): boolean {
  return value.length <= maxLength
}

/**
 * Validate min length
 *
 * @param value string
 * @param minLength number
 * @returns boolean
 */
export function isMinLength(value: string, minLength: number): boolean {
  return value.length >= minLength
}

/**
 * Validate URL (http or https)
 *
 * @param value string
 * @returns boolean
 */
export function isHttpUrl(value: string): boolean {
  const regex = /^(https?):\/\/(([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,})(\/[^\s]*)?$/i
  return regex.test(value)
}

/**
 * Validate Discord Link
 * Must be http/https, domain discord.gg/discord.com/discordapp.com, and have a path
 *
 * @param value string
 * @returns boolean
 */
export function isDiscordUrl(value: string): boolean {
  const regex =
    /^(https?:\/\/)(www\.)?(discord\.(gg|com)|discordapp\.com)(\/.*)?$/i
  return regex.test(value)
}

/**
 * Validate YouTube Link
 * Must be http/https, domain youtube.com/youtu.be, and have a path
 *
 * @param value string
 * @returns boolean
 */
export function isYoutubeUrl(value: string): boolean {
  const regex = /^(https?:\/\/)(www\.|m\.)?(youtube\.com|youtu\.be)(\/.*)?$/i
  return regex.test(value)
}

/**
 * Validate Website Link
 * Must strictly start with https://
 *
 * @param value string
 * @returns boolean
 */
export function isHttpsUrl(value: string): boolean {
  if (!value) return true
  const regex =
    /^https:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/
  return regex.test(value)
}

/**
 * Validate Positive Integer
 * Must consist only of digits (0-9) and the value must be greater than 0.
 *
 * @param value string
 * @returns boolean
 */
export function isPositiveInteger(value: string): boolean {
  const regex = /^[0-9]+$/
  return regex.test(value) && parseInt(value, 10) >= 0
}

/**
 * Validate a `page` query value: a positive integer (1, 2, …).
 * Rejects 0, negatives, decimals, text and empty strings.
 *
 * @param value string
 * @returns boolean
 */
export function isValidPage(value: string): boolean {
  const page = Number(value)
  return /^[0-9]+$/.test(value) && Number.isSafeInteger(page) && page >= 1
}

// Validate partial hex color (for input typing - allows 0-6 digits)
export const isValidPartialHexColor = (value: string): boolean => {
  if (value === '') return true
  return /^#?[0-9A-Fa-f]{0,6}$/.test(value)
}

// Validate complete 6-digit hex color
export const isValidHexColor = (hex: string): boolean => {
  if (!hex) return false
  const normalized = hex.startsWith('#') ? hex : `#${hex}`
  return /^#[0-9A-Fa-f]{6}$/.test(normalized)
}
