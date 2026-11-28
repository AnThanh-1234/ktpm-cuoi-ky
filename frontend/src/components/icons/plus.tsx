import type { SVGProps } from 'react'
import { memo, useId } from 'react'

const SvgPlus = (props: SVGProps<SVGSVGElement>) => {
  const gradientId = useId()

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width="20" height="20" rx="10" fill={`url(#${gradientId})`} />
      <path
        d="M4.59677 10.9937L4.59677 9.2294H9.13359L9.11784 4.70833H10.8822L10.8822 9.24516L15.4032 9.2294L15.4032 10.9937L10.8822 10.978V15.5148H9.11784L9.13359 10.9937L4.59677 10.9937Z"
        fill="#222222"
      />
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="9.99748"
          x2="19.9986"
          y2="9.99748"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#00BBFF" />
          <stop offset="1" stopColor="#118AE6" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const Memo = memo(SvgPlus)
export default Memo
