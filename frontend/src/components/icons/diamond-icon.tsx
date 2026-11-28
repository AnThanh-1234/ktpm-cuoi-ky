/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import type { SVGProps } from 'react'
import { memo } from 'react'

const SvgDiamond = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 19 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip0_22810_11622)">
      <mask
        id="mask0_22810_11622"
        maskUnits="userSpaceOnUse"
        x="0"
        y="5"
        width="16"
        height="16"
      >
        <path d="M0 5H16V21H0V5Z" fill="white" />
      </mask>
      <g mask="url(#mask0_22810_11622)">
        <path
          d="M4.23437 6.41016L0.46875 10.1758L8 19.5898L15.5312 10.1758L11.7656 6.41016H4.23437Z"
          stroke="white"
          strokeWidth="0.9375"
          strokeMiterlimit="10"
          strokeLinejoin="round"
        />
        <path
          d="M4.23437 6.41016L0.46875 10.1758L8 19.5898L15.5312 10.1758L11.7656 6.41016H4.23437Z"
          stroke="url(#paint0_linear_22810_11622)"
          strokeWidth="0.9375"
          strokeMiterlimit="10"
          strokeLinejoin="round"
        />
        <path
          d="M6.58788 6.41016L5.17578 10.1758L8 19.5898L10.8242 10.1758L9.41209 6.41016H6.58788Z"
          stroke="white"
          strokeWidth="0.9375"
          strokeMiterlimit="10"
          strokeLinejoin="round"
        />
        <path
          d="M6.58788 6.41016L5.17578 10.1758L8 19.5898L10.8242 10.1758L9.41209 6.41016H6.58788Z"
          stroke="url(#paint1_linear_22810_11622)"
          strokeWidth="0.9375"
          strokeMiterlimit="10"
          strokeLinejoin="round"
        />
        <path
          d="M0.46875 10.1758H15.5312"
          stroke="white"
          strokeWidth="0.9375"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M0.46875 10.1758H15.5312"
          stroke="url(#paint2_linear_22810_11622)"
          strokeWidth="0.9375"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_22810_11622"
        x1="0.46875"
        y1="13"
        x2="15.5312"
        y2="13"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF8D28" />
        <stop offset="1" stopColor="#FEEDA6" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_22810_11622"
        x1="5.17578"
        y1="13"
        x2="10.8242"
        y2="13"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF8D28" />
        <stop offset="1" stopColor="#FEEDA6" />
      </linearGradient>
      <linearGradient
        id="paint2_linear_22810_11622"
        x1="0.46875"
        y1="9.67578"
        x2="15.5312"
        y2="9.67578"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF8D28" />
        <stop offset="1" stopColor="#FEEDA6" />
      </linearGradient>
      <clipPath id="clip0_22810_11622">
        <rect width="16" height="26" fill="white" />
      </clipPath>
    </defs>
  </svg>
)

const Memo = memo(SvgDiamond)
export default Memo
