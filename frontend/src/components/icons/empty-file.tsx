import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgEmptyFile = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={120}
    height={120}
    fill="none"
    viewBox="0 0 120 120"
    {...props}
  >
    <path
      fill="url(#paint0_linear_2313_13081)"
      fillRule="evenodd"
      d="M103.125 26.863H22.5a5.625 5.625 0 0 0-5.625 5.625v11.25h86.25z"
      clipRule="evenodd"
    />
    <path
      fill="url(#paint1_linear_2313_13081)"
      fillRule="evenodd"
      d="M103.125 23.7a5.625 5.625 0 0 0-5.625-5.625H68.102a7.5 7.5 0 0 0-6.512 3.778c-2.214 3.878-5.34 9.347-5.34 9.347h46.875z"
      clipRule="evenodd"
    />
    <path
      fill="url(#paint2_linear_2313_13081)"
      fillRule="evenodd"
      d="M16.875 32.134h86.25v3.493h-86.25z"
      clipRule="evenodd"
    />
    <path
      fill="url(#paint3_linear_2313_13081)"
      fillRule="evenodd"
      d="M109.44 42.958a7.505 7.505 0 0 0-7.429-8.533H17.989a7.5 7.5 0 0 0-7.429 8.533l7.292 52.5a7.5 7.5 0 0 0 7.429 6.467h69.438a7.5 7.5 0 0 0 7.429-6.467z"
      clipRule="evenodd"
    />
    <path
      fill="#E9F3FC"
      fillRule="evenodd"
      d="M11.19 47.495a7.497 7.497 0 0 1 7.47-6.832h82.68a7.5 7.5 0 0 1 7.47 6.832l.63-4.537a7.505 7.505 0 0 0-7.429-8.533H17.989a7.5 7.5 0 0 0-7.429 8.533z"
      clipRule="evenodd"
    />
    <path
      fill="url(#paint4_linear_2313_13081)"
      fillRule="evenodd"
      d="M51.565 83.224a3.75 3.75 0 0 0-3.75-3.75h-15c-2.07 0-3.75 1.68-3.75 3.75v3.75a3.75 3.75 0 0 0 3.75 3.75h15a3.75 3.75 0 0 0 3.75-3.75z"
      clipRule="evenodd"
    />
    <path
      fill="url(#paint5_linear_2313_13081)"
      d="M79.688 48c10.865 0 19.688 8.822 19.688 19.688 0 4.255-1.355 8.197-3.655 11.418l15.69 15.69a2.814 2.814 0 0 1-3.979 3.977L91.835 83.176a19.6 19.6 0 0 1-12.147 4.199c-10.866 0-19.689-8.822-19.689-19.687S68.822 48 79.689 48m0 5.625c-7.76 0-14.062 6.302-14.062 14.063 0 7.76 6.301 14.062 14.062 14.062s14.063-6.302 14.063-14.062c0-7.761-6.303-14.063-14.063-14.063"
    />
    <defs>
      <linearGradient
        id="paint0_linear_2313_13081"
        x1={16.875}
        x2={103.125}
        y1={31.626}
        y2={31.626}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#CADCF0" />
        <stop offset={1} stopColor="#A4BBDB" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_2313_13081"
        x1={8.88}
        x2={103.622}
        y1={32.396}
        y2={32.396}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#CADCF0" />
        <stop offset={1} stopColor="#A4BBDB" />
      </linearGradient>
      <linearGradient
        id="paint2_linear_2313_13081"
        x1={16.875}
        x2={103.125}
        y1={33.879}
        y2={33.879}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#A4BBDB" />
        <stop offset={1} stopColor="#8DA3BE" />
      </linearGradient>
      <linearGradient
        id="paint3_linear_2313_13081"
        x1={10.489}
        x2={109.511}
        y1={68.175}
        y2={68.175}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#E9F3FC" />
        <stop offset={1} stopColor="#CADCF0" />
      </linearGradient>
      <linearGradient
        id="paint4_linear_2313_13081"
        x1={29.064}
        x2={52.649}
        y1={79.551}
        y2={82.712}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#006AE3" />
        <stop offset={1} stopColor="#0027C4" />
      </linearGradient>
      <linearGradient
        id="paint5_linear_2313_13081"
        x1={60.001}
        x2={115.478}
        y1={48.353}
        y2={52.117}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#006AE3" />
        <stop offset={1} stopColor="#0027C4" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgEmptyFile)
export default Memo
