import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCrown = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M16.0003 4.75C16.3625 4.75012 16.7073 4.90702 16.9446 5.18066L23.3626 12.5811L30.2024 9.25098C30.6493 9.03342 31.1828 9.10142 31.5608 9.42383C31.9389 9.74645 32.0901 10.2627 31.9456 10.7383L27.1956 26.3633C27.0356 26.8897 26.5504 27.2498 26.0003 27.25H6.00027C5.44996 27.25 4.96404 26.8898 4.80398 26.3633L0.0539825 10.7383C-0.0904557 10.2627 0.060687 9.74646 0.438748 9.42383C0.816855 9.10136 1.3502 9.03347 1.79715 9.25098L8.63699 12.5811L15.0559 5.18066C15.2934 4.90715 15.6381 4.75 16.0003 4.75ZM9.89676 14.9443C9.52591 15.3715 8.9144 15.4967 8.40555 15.249L3.27957 12.7529L6.92605 24.75H25.0735L28.72 12.7529L23.594 15.249C23.0853 15.4967 22.4736 15.3717 22.1028 14.9443L16.0003 7.9082L9.89676 14.9443Z"
      fill="url(#paint0_linear_8334_45452)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_8334_45452"
        x1="0"
        y1="15.9972"
        x2="31.9974"
        y2="15.9972"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#00BBFF" />
        <stop offset="1" stopColor="#118AE6" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgCrown)
export default Memo
