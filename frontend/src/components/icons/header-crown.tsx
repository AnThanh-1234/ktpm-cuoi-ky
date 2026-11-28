import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgHeaderCrown = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={20}
      height={19}
      fill="none"
      viewBox="0 0 20 19"
      {...props}
    >
      <path
        fill={`url(#${id}-paint0_linear)`}
        d="M3 18.125v-2.014h14v2.014zm0-3.524L1.725 6.52a.6.6 0 0 0-.113.013.6.6 0 0 1-.112.012q-.625 0-1.062-.44A1.46 1.46 0 0 1 0 5.035q0-.63.438-1.07.436-.44 1.062-.44.625 0 1.063.44T3 5.035q0 .175-.038.327-.038.15-.087.277L6 7.049l3.125-4.305a1.55 1.55 0 0 1-.45-.529A1.5 1.5 0 0 1 8.5 1.51q0-.63.438-1.07Q9.374 0 10 0q.624 0 1.063.44.437.44.437 1.07 0 .378-.175.705a1.55 1.55 0 0 1-.45.529L14 7.049l3.125-1.41a2 2 0 0 1-.087-.277Q17 5.212 17 5.035q0-.63.438-1.07.437-.44 1.062-.44t1.063.44q.437.44.437 1.07t-.437 1.07-1.063.44a.6.6 0 0 1-.113-.012.6.6 0 0 0-.112-.013L17 14.6z"
      />
      <defs>
        <linearGradient
          id={`${id}-paint0_linear`}
          x1={0}
          x2={19.999}
          y1={9.06}
          y2={9.06}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
      </defs>
    </svg>
  )
}
const Memo = memo(SvgHeaderCrown)
export default Memo
