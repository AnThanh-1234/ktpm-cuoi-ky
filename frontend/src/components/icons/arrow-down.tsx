import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgArrowUpOutline = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M12.0002 21H11.9972C11.8632 21 11.7353 20.973 11.6193 20.925C11.5003 20.876 11.3893 20.804 11.2933 20.707L5.29325 14.707C4.90225 14.316 4.90225 13.684 5.29325 13.293C5.68425 12.902 6.31625 12.902 6.70725 13.293L11.0002 17.586V4C11.0002 3.448 11.4482 3 12.0002 3C12.5522 3 13.0002 3.448 13.0002 4V17.586L17.2932 13.293C17.6842 12.902 18.3163 12.902 18.7073 13.293C19.0983 13.684 19.0983 14.316 18.7073 14.707L12.7072 20.707C12.6112 20.804 12.4992 20.876 12.3812 20.925C12.2652 20.973 12.1372 21 12.0033 21H12.0002Z"
      fill="white"
    />
  </svg>
)
const Memo = memo(SvgArrowUpOutline)
export default Memo
