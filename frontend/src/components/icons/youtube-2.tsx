import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgYoutube2 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="40"
    height="28"
    viewBox="0 0 40 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_1624_57660)">
      <path
        d="M4.3828 27.1533C2.65885 26.6862 1.3148 25.3139 0.818093 23.6205C0 20.4963 0 13.9854 0 13.9854C0 13.9854 0 7.47447 0.818093 4.37959C1.3148 2.657 2.65885 1.31384 4.3828 0.846725C7.47995 0 19.9854 0 19.9854 0C19.9854 0 32.52 0 35.6173 0.846725C37.3704 1.31384 38.6852 2.657 39.1528 4.37959C40 7.47447 40 13.9854 40 13.9854C40 13.9854 40 20.4963 39.1528 23.6205C38.6852 25.3139 37.3703 26.6862 35.6173 27.1533C32.52 28 19.9854 28 19.9854 28C19.9854 28 7.47985 28 4.3828 27.1533ZM16.0116 20L26.3843 13.9854L16.0116 8.00004V20Z"
        fill="#FF0033"
      />
      <path
        d="M16.0117 19.9999L26.3844 13.9853L16.0117 8V19.9999Z"
        fill="white"
      />
    </g>
    <defs>
      <clipPath id="clip0_1624_57660">
        <rect width="40" height="28" fill="#FFFFFF" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgYoutube2)
export default Memo
