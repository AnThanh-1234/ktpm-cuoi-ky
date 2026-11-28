import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface ILiveIconProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgLive: FC<ILiveIconProps> = ({ fillColor = '#fff', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={32}
    height={32}
    fill="none"
    viewBox="0 0 32 32"
    {...props}
  >
    <g clipPath="url(#clip0_2344_7014)">
      <path
        fill={fillColor}
        d="M19.207.417a1.115 1.115 0 0 1 1.74 1.394l-3.011 3.765h2.142c5.91 0 10.039 3.67 10.039 8.923v6.693c0 5.535-4.504 10.04-10.04 10.04h-8.923c-5.535 0-10.04-4.504-10.04-10.04V14.5c.001-5.254 4.13-8.923 10.04-8.923h2.141l-3.012-3.765A1.114 1.114 0 1 1 12.025.417l3.59 4.49zm-8.053 7.39c-3.887 0-7.809 2.07-7.809 6.692v6.693c0 4.306 3.503 7.808 7.809 7.808h8.924c4.305 0 7.807-3.502 7.807-7.808V14.5c0-4.623-3.92-6.692-7.807-6.692zm1.681 5.722c.35-.198.779-.193 1.124.014l5.577 3.347a1.115 1.115 0 0 1 0 1.912l-5.578 3.346a1.11 1.11 0 0 1-1.123.015 1.12 1.12 0 0 1-.566-.97v-6.694c0-.402.217-.772.566-.97"
      />
    </g>
    <defs>
      <clipPath id="clip0_2344_7014">
        <path fill="#fff" d="M0 0h31.231v31.231H0z" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgLive)
export default Memo
