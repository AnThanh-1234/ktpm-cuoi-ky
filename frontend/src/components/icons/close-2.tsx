import type { FC } from 'react'
import { memo } from 'react'

const SvgClose2: FC = ({ ...props }) => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 13 13"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <rect
      x="0.361111"
      y="0.361111"
      width="12.2778"
      height="12.2778"
      rx="6.13889"
      fill="#373737"
    />
    <rect
      x="0.361111"
      y="0.361111"
      width="12.2778"
      height="12.2778"
      rx="6.13889"
      stroke="#535353"
    />
    <path
      d="M4.42029 9.46137L3.60938 8.65045L5.69459 6.56524L3.60938 4.49451L4.42029 3.68359L6.5055 5.76881L8.57624 3.68359L9.38715 4.49451L7.30194 6.56524L9.38715 8.65045L8.57624 9.46137L6.5055 7.37616L4.42029 9.46137Z"
      fill="white"
    />
  </svg>
)
const Memo = memo(SvgClose2)
export default Memo
