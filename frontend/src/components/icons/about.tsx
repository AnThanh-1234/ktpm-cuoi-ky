import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgAbout = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={40}
      height={40}
      fill="none"
      viewBox="0 0 40 40"
      {...props}
    >
      <path
        fill={`url(#${id}-paint0_linear)`}
        d="m13.48 11.235 1.17 1.61a9 9 0 0 1 2.495-1.273l.615 1.892a6.9 6.9 0 0 0-1.94.991c-.591.43-1.11.95-1.542 1.54l-1.61-1.17a8.9 8.9 0 0 0-1.273 2.497L9.5 16.707a10.9 10.9 0 0 0-.533 3.382h-1.99c0 1.395.222 2.738.63 3.996l-1.892.615a14.9 14.9 0 0 0 2.123 4.16l-1.61 1.169A16.84 16.84 0 0 1 3 20.087h1.99c0-1.61.255-3.16.726-4.611l1.893.615a12.9 12.9 0 0 1 1.839-3.605l1.61 1.169a11 11 0 0 1 2.421-2.42z"
      />
      <path
        fill={`url(#${id}-paint1_linear)`}
        d="M13.29 22.24c.229.702.564 1.357.99 1.942l-1.61 1.17a9 9 0 0 0 1.98 1.98l-1.17 1.61a11 11 0 0 0 3.051 1.557l-.614 1.892c1.259.409 2.602.63 3.996.63v1.99c1.61 0 3.16-.256 4.612-.728l.615 1.893a16.9 16.9 0 0 1-5.228.824 17 17 0 0 1-5.228-.824l.615-1.893a14.9 14.9 0 0 1-4.16-2.122l1.17-1.61a13 13 0 0 1-2.861-2.861l1.61-1.17A11 11 0 0 1 9.5 23.47l1.894-.615a9 9 0 0 1-.437-2.767h1.99c0 .751.119 1.474.34 2.152z"
      />
      <path
        fill={`url(#${id}-paint2_linear)`}
        d="M36.825 20.088c0 1.825-.29 3.581-.824 5.228a16.9 16.9 0 0 1-2.405 4.714l-1.61-1.17a15 15 0 0 1-3.302 3.302l-1.169-1.61c-1.087.79-2.3 1.417-3.605 1.84l-.615-1.893a11 11 0 0 1-3.382.533v-1.989a9 9 0 0 1-2.767-.436l.615-1.893c.678.22 1.401.34 2.152.34s1.474-.12 2.152-.34l.615 1.893a8.9 8.9 0 0 0 2.495-1.274l1.17 1.61a11 11 0 0 0 2.42-2.42l1.611 1.17a12.9 12.9 0 0 0 1.839-3.605l1.892.615c.472-1.453.727-3.003.727-4.612h1.99z"
      />
      <path
        fill={`url(#${id}-paint3_linear)`}
        d="M29.853 6.406a17 17 0 0 1 3.742 3.741l-1.61 1.17a14.9 14.9 0 0 1 2.122 4.159l-1.892.615c.408 1.26.63 2.602.63 3.996h-1.99c0 1.181-.187 2.318-.533 3.382l-1.893-.615a9 9 0 0 1-1.274 2.496l-1.61-1.17a6.93 6.93 0 0 0 1.33-4.093h1.989a9 9 0 0 0-.437-2.766l1.894-.615a10.9 10.9 0 0 0-1.557-3.05l1.61-1.17a13 13 0 0 0-2.86-2.861l1.169-1.61a14.9 14.9 0 0 0-4.16-2.123L25.138 4a16.9 16.9 0 0 1 4.714 2.406z"
      />
      <path
        fill={`url(#${id}-paint4_linear)`}
        d="m14.736 4.154.564 1.74q.546-.177 1.108-.313a15 15 0 0 1 3.505-.414v1.989c1.395 0 2.739.222 3.997.63l-.615 1.892c1.103.358 2.13.888 3.05 1.557l-1.169 1.61a9 9 0 0 1 1.98 1.981l-1.61 1.17a6.98 6.98 0 0 0-3.48-2.532l.614-1.892a9 9 0 0 0-2.767-.436v-1.99c-1.18 0-2.318.188-3.382.534l-.614-1.893a12.9 12.9 0 0 0-3.605 1.84l-1.17-1.61a15 15 0 0 0-3.302 3.301l-1.61-1.17a17 17 0 0 1 3.741-3.74A16.9 16.9 0 0 1 14.685 4l.05.155z"
      />
      <defs>
        <linearGradient
          id={`${id}-paint0_linear`}
          x1={3}
          x2={17.759}
          y1={20.63}
          y2={20.63}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
        <linearGradient
          id={`${id}-paint1_linear`}
          x1={9.448}
          x2={25.138}
          y1={28.542}
          y2={28.542}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
        <linearGradient
          id={`${id}-paint2_linear`}
          x1={17.146}
          x2={36.824}
          y1={26.238}
          y2={26.238}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
        <linearGradient
          id={`${id}-paint3_linear`}
          x1={24.523}
          x2={34.106}
          y1={14.672}
          y2={14.672}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
        <linearGradient
          id={`${id}-paint4_linear`}
          x1={6.23}
          x2={27.155}
          y1={9.997}
          y2={9.997}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
      </defs>
    </svg>
  )
}
const Memo = memo(SvgAbout)
export default Memo
