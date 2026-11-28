import { pxToRem } from '@/shared/utils'
import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgGift1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="113"
    height="113"
    viewBox="0 0 113 113"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11.25 52.5H41.25V112.5H15C12.9375 112.5 11.25 110.812 11.25 108.75V52.5ZM71.25 52.5V112.5H97.5C99.5625 112.5 101.25 110.812 101.25 108.75V52.5H71.25ZM0 30V45H41.25V26.25H3.75C1.6875 26.25 0 27.9375 0 30ZM108.75 26.25H71.25V45H112.5V30C112.5 27.9375 110.812 26.25 108.75 26.25ZM90 15C90 16.35 89.775 17.5875 89.2875 18.75H78.75C81.075 17.6625 82.5 16.3875 82.5 15C82.5 10.875 79.125 7.5 75 7.5C70.9125 7.5 64.0125 10.875 61.2 18.75H51.3C48.4875 10.875 41.5875 7.5 37.5 7.5C33.375 7.5 30 10.875 30 15C30 16.3875 31.425 17.6625 33.75 18.75H23.2125C22.725 17.5875 22.5 16.35 22.5 15C22.5 6.7125 29.2125 0 37.5 0C43.8 0 51.675 4.0875 56.25 11.85C60.825 4.0875 68.7 0 75 0C83.2875 0 90 6.7125 90 15ZM63.75 26.25H48.75V112.5H63.75V26.25Z"
      fill="url(#paint0_linear_21846_6983)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_21846_6983"
        x1="0"
        y1="56.2358"
        x2="112.492"
        y2="56.2358"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#00BBFF" />
        <stop offset="1" stopColor="#118AE6" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgGift1)
export default Memo
