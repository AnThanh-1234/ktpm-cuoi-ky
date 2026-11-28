import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgDelete = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={props.width ?? '20'}
    height={props.height ?? '20'}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M6.32769 16.6673C5.92028 16.6673 5.57152 16.5223 5.28139 16.2321C4.99127 15.942 4.84621 15.5932 4.84621 15.1858V5.55621H4.10547V4.07473H7.80917V3.33398H12.2536V4.07473H15.9573V5.55621H15.2166V15.1858C15.2166 15.5932 15.0715 15.942 14.7814 16.2321C14.4913 16.5223 14.1425 16.6673 13.7351 16.6673H6.32769ZM13.7351 5.55621H6.32769V15.1858H13.7351V5.55621ZM7.80917 13.7044H9.29065V7.03769H7.80917V13.7044ZM10.7721 13.7044H12.2536V7.03769H10.7721V13.7044Z"
      fill={props.fill ?? '#D6D6D6'}
    />
  </svg>
)
const Memo = memo(SvgDelete)
export default Memo
