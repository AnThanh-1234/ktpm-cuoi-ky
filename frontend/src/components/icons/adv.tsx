import type { SVGProps } from 'react'
import { memo } from 'react'
const AdvSVG = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width="6"
      height="4"
      viewBox="0 0 6 4"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g clipPath="url(#clip0_5189_60780)">
        <mask id="path-1-inside-1_5189_60780" fill="white">
          <path d="M0 2C0 0.895431 0.895431 0 2 0H205C206.105 0 207 0.895431 207 2V2C207 3.10457 206.105 4 205 4H2C0.895434 4 0 3.10457 0 2V2Z" />
        </mask>
        <path
          d="M5.98047 4H2C3.10457 4 4 3.10457 4 2H0C0 -1.30719 2.67574 -3.98849 5.98047 -3.99902V4ZM17.9219 -4V4H9.96094V-4H17.9219ZM29.8623 -4V4H21.9023V-4H29.8623ZM41.8037 -4V4H33.8428V-4H41.8037ZM53.7451 -4V4H45.7842V-4H53.7451ZM65.6865 -4V4H57.7256V-4H65.6865ZM77.6279 -4V4H69.667V-4H77.6279ZM89.5684 -4V4H81.6074V-4H89.5684ZM101.51 -4V4H93.5488V-4H101.51ZM113.451 -4V4H105.49V-4H113.451ZM125.393 -4V4H117.432V-4H125.393ZM137.333 -4V4H129.373V-4H137.333ZM149.274 -4V4H141.313V-4H149.274ZM161.216 -4V4H153.255V-4H161.216ZM173.157 -4V4H165.196V-4H173.157ZM185.098 -4V4H177.138V-4H185.098ZM197.039 -4V4H189.078V-4H197.039ZM201.02 -3.99902C204.324 -3.98849 207 -1.30719 207 2H203C203 3.10458 203.895 4 205 4H201.02V-3.99902Z"
          fill="white"
          fillOpacity="0.3"
          mask="url(#path-1-inside-1_5189_60780)"
        />
      </g>
      <defs>
        <clipPath id="clip0_5189_60780">
          <rect width="6" height="4" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}
const Memo = memo(AdvSVG)
export default Memo
