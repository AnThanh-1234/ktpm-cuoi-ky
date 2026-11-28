import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgMedalReward = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 52 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        opacity="0.2"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M24.5555 11.6673C25.4493 11.1513 26.5505 11.1513 27.4443 11.6673L38.9411 18.305C39.8349 18.821 40.3855 19.7747 40.3855 20.8068V34.0821C40.3855 35.1142 39.8349 36.0679 38.9411 36.584L27.4443 43.2216C26.5505 43.7377 25.4493 43.7377 24.5555 43.2216L13.0587 36.584C12.1649 36.0679 11.6143 35.1142 11.6143 34.0821L11.6143 20.8068C11.6143 19.7747 12.1649 18.821 13.0587 18.305L24.5555 11.6673Z"
        fill="#0274F3"
        style={{ mixBlendMode: 'multiply' }}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M24.5553 10.2226C25.4492 9.70657 26.5504 9.70657 27.4442 10.2226L38.941 16.8603C39.8348 17.3763 40.3854 18.33 40.3854 19.3621V32.6374C40.3854 33.6695 39.8348 34.6232 38.941 35.1393L27.4442 41.7769C26.5504 42.293 25.4492 42.293 24.5553 41.7769L13.0586 35.1393C12.1648 34.6232 11.6141 33.6695 11.6141 32.6374V19.3621C11.6141 18.33 12.1648 17.3763 13.0586 16.8603L24.5553 10.2226Z"
        fill={`url(#${id}-paint0_linear)`}
        stroke="#FFF04D"
        strokeOpacity="0.4"
        strokeWidth="0.722222"
      />
      <mask
        id={`${id}-mask0`}
        style={{ maskType: 'luminance' }}
        maskUnits="userSpaceOnUse"
        x="11"
        y="9"
        width="30"
        height="34"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M24.5553 10.2226C25.4492 9.70657 26.5504 9.70657 27.4442 10.2226L38.941 16.8603C39.8348 17.3763 40.3854 18.33 40.3854 19.3621V32.6374C40.3854 33.6695 39.8348 34.6232 38.941 35.1393L27.4442 41.7769C26.5504 42.293 25.4492 42.293 24.5553 41.7769L13.0586 35.1393C12.1648 34.6232 11.6141 33.6695 11.6141 32.6374V19.3621C11.6141 18.33 12.1648 17.3763 13.0586 16.8603L24.5553 10.2226Z"
          fill="white"
          stroke="white"
          strokeWidth="0.722222"
        />
      </mask>
      <g mask={`url(#${id}-mask0)`}>
        <path
          d="M27.2635 10.5354C26.4814 10.0839 25.5178 10.0839 24.7357 10.5354L13.239 17.1731C12.4569 17.6246 11.9751 18.4591 11.9751 19.3622L11.9751 32.6375C11.9751 33.5406 12.4569 34.3751 13.239 34.8266L24.7357 41.4643C25.5178 41.9158 26.4814 41.9158 27.2635 41.4643L38.7603 34.8266C39.5424 34.3751 40.0242 33.5406 40.0242 32.6375V19.3622C40.0242 18.4591 39.5424 17.6246 38.7603 17.1731L27.2635 10.5354Z"
          stroke="#F9B607"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
        <path
          d="M40.0242 32.6375V19.3622C40.0242 18.4591 39.5424 17.6246 38.7603 17.1731L27.2635 10.5354C26.4814 10.0839 25.5178 10.0839 24.7357 10.5354L13.239 17.1731C12.4569 17.6246 11.9751 18.4591 11.9751 19.3622L11.9751 32.6375"
          stroke="#FBC618"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
        <path
          opacity="0.6"
          d="M40.0242 19.3622C40.0242 18.4591 39.5424 17.6246 38.7603 17.1731L27.2635 10.5354C26.4814 10.0839 25.5178 10.0839 24.7357 10.5354L13.239 17.1731C12.4569 17.6246 11.9751 18.4591 11.9751 19.3622"
          stroke="#FFF24E"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
        <path
          opacity="0.4"
          d="M27.2635 10.5354C26.4814 10.0839 25.5178 10.0839 24.7357 10.5354C24.7357 10.5354 20.9034 12.748 18.9873 13.8543"
          stroke="white"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
        <path
          d="M24.736 10.5352C24.736 10.5352 22.7078 11.7061 21.8618 12.1946"
          stroke="white"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
        <path
          opacity="0.4"
          d="M27.2637 41.4641C28.6158 40.6835 29.5739 40.1303 30.1379 39.8047"
          stroke="white"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
      </g>
      <g filter={`url(#${id}-filter0_d)`}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M25.2777 14.8613C25.7246 14.6033 26.2752 14.6033 26.7221 14.8613L35.2851 19.8051C35.732 20.0632 36.0073 20.54 36.0073 21.0561V30.9437C36.0073 31.4598 35.732 31.9366 35.2851 32.1946L26.7221 37.1385C26.2752 37.3965 25.7246 37.3965 25.2777 37.1385L16.7147 32.1946C16.2678 31.9366 15.9925 31.4598 15.9925 30.9437V21.0561C15.9925 20.54 16.2678 20.0632 16.7147 19.8051L25.2777 14.8613Z"
          fill={`url(#${id}-paint1_linear)`}
        />
        <path
          d="M25.0967 14.5488C25.6553 14.2263 26.3437 14.2264 26.9023 14.5488L35.4658 19.4922C36.0243 19.8147 36.368 20.4108 36.3682 21.0557V30.9434C36.3682 31.5884 36.0245 32.1853 35.4658 32.5078L26.9023 37.4512C26.3437 37.7736 25.6552 37.7737 25.0967 37.4512L16.5342 32.5078C15.9755 32.1853 15.6318 31.5884 15.6318 30.9434V21.0557C15.632 20.4108 15.9757 19.8147 16.5342 19.4922L25.0967 14.5488Z"
          stroke="#F5900D"
          strokeOpacity="0.1"
          style={{ mixBlendMode: 'multiply' }}
          strokeWidth="0.722222"
        />
      </g>
      <mask
        id={`${id}-mask1`}
        style={{ maskType: 'luminance' }}
        maskUnits="userSpaceOnUse"
        x="15"
        y="14"
        width="22"
        height="24"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M25.2777 14.8613C25.7246 14.6033 26.2752 14.6033 26.7221 14.8613L35.2851 19.8051C35.732 20.0632 36.0073 20.54 36.0073 21.0561V30.9437C36.0073 31.4598 35.732 31.9366 35.2851 32.1946L26.7221 37.1385C26.2752 37.3965 25.7246 37.3965 25.2777 37.1385L16.7147 32.1946C16.2678 31.9366 15.9925 31.4598 15.9925 30.9437V21.0561C15.9925 20.54 16.2678 20.0632 16.7147 19.8051L25.2777 14.8613Z"
          fill="white"
        />
      </mask>
      <g mask={`url(#${id}-mask1)`}>
        <g opacity="0.3" style={{ mixBlendMode: 'multiply' }}>
          <path
            d="M28.8887 37.5557H23.1113L26 26L28.8887 37.5557ZM19.8721 36.2139L15.7861 32.1279L26 26L19.8721 36.2139ZM36.2139 32.1279L32.1279 36.2139L26 26L36.2139 32.1279ZM26 26L14.4443 28.8887V23.1113L26 26ZM37.5557 28.8887L26 26L37.5557 23.1113V28.8887ZM26 26L23.1113 14.4443H28.8887L26 26ZM36.2139 19.8721L26 26L32.1279 15.7861L36.2139 19.8721ZM26 26L15.7861 19.8721L19.8721 15.7861L26 26Z"
            fill="#FFD640"
          />
        </g>
        <path
          opacity="0.4"
          d="M35.1048 20.1178L26.5418 15.1739C26.2066 14.9804 25.7937 14.9804 25.4585 15.1739C24.4514 15.7554 23.7378 16.1674 23.3177 16.4099C22.4435 16.9146 21.7299 17.3266 21.177 17.6459C20.2255 18.1952 18.7984 19.0191 16.8955 20.1178"
          stroke="white"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
        <path
          d="M25.4586 15.1738C24.4515 15.7553 23.7379 16.1673 23.3179 16.4098"
          stroke="white"
          strokeWidth="0.722222"
          strokeLinecap="round"
        />
      </g>
      <g filter={`url(#${id}-filter1_d)`}>
        <path
          d="M24.1582 23.4648L26.0001 20.7773L27.8419 23.4648L30.9669 24.386L28.9802 26.9681L29.0697 30.2249L26.0001 29.1333L22.9304 30.2249L23.0199 26.9681L21.0332 24.386L24.1582 23.4648Z"
          fill="white"
        />
        <path
          d="M26 20.0547C26.2382 20.0547 26.461 20.1727 26.5957 20.3691L28.292 22.8447L31.1709 23.6934C31.3994 23.7607 31.5797 23.9365 31.6533 24.1631C31.7269 24.3896 31.6843 24.6374 31.5391 24.8262L29.709 27.2041L29.792 30.2051C29.7985 30.4432 29.6868 30.6696 29.4941 30.8096C29.3016 30.9494 29.0524 30.9849 28.8281 30.9053L26 29.8994L23.1719 30.9053C22.9476 30.9849 22.6984 30.9494 22.5059 30.8096C22.3132 30.6696 22.2015 30.4432 22.208 30.2051L22.29 27.2041L20.4609 24.8262C20.3158 24.6374 20.2732 24.3896 20.3467 24.1631C20.4203 23.9365 20.6006 23.7607 20.8291 23.6934L23.707 22.8447L25.4043 20.3691C25.5389 20.1727 25.7618 20.0547 26 20.0547Z"
          stroke="white"
          strokeWidth="1.44444"
          strokeLinejoin="round"
        />
      </g>
      <g filter={`url(#${id}-filter2_i)`}>
        <path
          d="M24.1582 23.4648L26.0001 20.7773L27.8419 23.4648L30.9669 24.386L28.9802 26.9681L29.0697 30.2249L26.0001 29.1333L22.9304 30.2249L23.0199 26.9681L21.0332 24.386L24.1582 23.4648Z"
          fill={`url(#${id}-paint2_linear)`}
        />
      </g>
      <g filter={`url(#${id}-filter3_d)`}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M33.1579 20.7856L32.7828 20.6377C32.5534 20.5472 32.4408 20.2879 32.5313 20.0585C32.5766 19.9434 32.6677 19.8524 32.7828 19.807L33.1579 19.659C33.5904 19.4885 33.9328 19.1461 34.1034 18.7135L34.2513 18.3385C34.3418 18.1091 34.6011 17.9964 34.8305 18.0869C34.9456 18.1323 35.0366 18.2234 35.082 18.3385L35.23 18.7135C35.4005 19.1461 35.7429 19.4885 36.1755 19.659L36.5505 19.807C36.7799 19.8974 36.8925 20.1567 36.8021 20.3861C36.7567 20.5012 36.6656 20.5923 36.5505 20.6377L36.1755 20.7856C35.7429 20.9562 35.4005 21.2986 35.23 21.7311L35.082 22.1062C34.9916 22.3356 34.7322 22.4482 34.5029 22.3577C34.3878 22.3124 34.2967 22.2213 34.2513 22.1062L34.1034 21.7311C33.9328 21.2986 33.5904 20.9562 33.1579 20.7856Z"
          fill="white"
        />
      </g>
      <g filter={`url(#${id}-filter4_d)`}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M18.4942 32.1535L18.2442 32.0548C18.0913 31.9945 18.0162 31.8217 18.0765 31.6687C18.1068 31.592 18.1675 31.5313 18.2442 31.501L18.4942 31.4024C18.7826 31.2887 19.0109 31.0604 19.1246 30.7721L19.2232 30.522C19.2835 30.3691 19.4564 30.294 19.6093 30.3543C19.686 30.3846 19.7468 30.4453 19.777 30.522L19.8756 30.7721C19.9894 31.0604 20.2176 31.2887 20.506 31.4024L20.756 31.501C20.909 31.5614 20.984 31.7342 20.9237 31.8872C20.8935 31.9639 20.8327 32.0246 20.756 32.0548L20.506 32.1535C20.2176 32.2672 19.9894 32.4954 19.8756 32.7838L19.777 33.0339C19.7167 33.1868 19.5438 33.2619 19.3909 33.2015C19.3142 33.1713 19.2535 33.1106 19.2232 33.0339L19.1246 32.7838C19.0109 32.4954 18.7826 32.2672 18.4942 32.1535Z"
          fill="white"
        />
      </g>
      <g filter={`url(#${id}-filter5_d)`}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M17.5528 21.1322L17.4278 21.0828C17.3513 21.0527 17.3138 20.9663 17.3439 20.8898C17.359 20.8514 17.3894 20.8211 17.4278 20.8059L17.5528 20.7566C17.697 20.6998 17.8111 20.5856 17.868 20.4415L17.9173 20.3164C17.9474 20.24 18.0339 20.2024 18.1103 20.2326C18.1487 20.2477 18.179 20.2781 18.1942 20.3164L18.2435 20.4415C18.3003 20.5856 18.4145 20.6998 18.5586 20.7566L18.6837 20.8059C18.7601 20.8361 18.7977 20.9225 18.7675 20.999C18.7524 21.0374 18.722 21.0677 18.6837 21.0828L18.5586 21.1322C18.4145 21.189 18.3003 21.3031 18.2435 21.4473L18.1942 21.5723C18.164 21.6488 18.0776 21.6864 18.0011 21.6562C17.9628 21.6411 17.9324 21.6107 17.9173 21.5723L17.868 21.4473C17.8111 21.3031 17.697 21.189 17.5528 21.1322Z"
          fill="white"
        />
      </g>
      <g filter={`url(#${id}-filter6_d)`}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M32.8289 33.1428L32.6414 33.0688C32.5267 33.0236 32.4704 32.894 32.5156 32.7793C32.5383 32.7217 32.5839 32.6762 32.6414 32.6535L32.8289 32.5795C33.0452 32.4942 33.2164 32.323 33.3017 32.1068L33.3757 31.9192C33.4209 31.8045 33.5505 31.7482 33.6652 31.7935C33.7228 31.8162 33.7683 31.8617 33.791 31.9192L33.865 32.1068C33.9503 32.323 34.1215 32.4942 34.3377 32.5795L34.5253 32.6535C34.64 32.6987 34.6963 32.8284 34.651 32.9431C34.6283 33.0006 34.5828 33.0462 34.5253 33.0688L34.3377 33.1428C34.1215 33.2281 33.9503 33.3993 33.865 33.6156L33.791 33.8031C33.7458 33.9178 33.6161 33.9741 33.5014 33.9289C33.4439 33.9062 33.3983 33.8606 33.3757 33.8031L33.3017 33.6156C33.2164 33.3993 33.0452 33.2281 32.8289 33.1428Z"
          fill="white"
        />
      </g>
      <defs>
        <filter
          id={`${id}-filter0_d`}
          x="13.8261"
          y="13.2236"
          width="24.3479"
          height="26.9973"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="0.722222" />
          <feGaussianBlur stdDeviation="0.722222" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.927721 0 0 0 0 0.665867 0 0 0 0 0.0535899 0 0 0 0.4 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_22283_5836"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_22283_5836"
            result="shape"
          />
        </filter>
        <filter
          id={`${id}-filter1_d`}
          x="18.1444"
          y="18.6108"
          width="15.7112"
          height="15.2253"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="0.722222" />
          <feGaussianBlur stdDeviation="0.722222" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.996078 0 0 0 0 0.733333 0 0 0 0 0.105882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_22283_5836"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_22283_5836"
            result="shape"
          />
        </filter>
        <filter
          id={`${id}-filter2_i`}
          x="21.0332"
          y="20.7773"
          width="9.93359"
          height="10.17"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="0.722222" />
          <feGaussianBlur stdDeviation="0.361111" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.634454 0 0 0 0 0 0 0 0 0.4 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_22283_5836"
          />
        </filter>
        <filter
          id={`${id}-filter3_d`}
          x="31.0556"
          y="16.6112"
          width="7.22238"
          height="7.22238"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="0.722222" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_22283_5836"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_22283_5836"
            result="shape"
          />
        </filter>
        <filter
          id={`${id}-filter4_d`}
          x="16.6112"
          y="28.8891"
          width="5.77756"
          height="5.77756"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="0.722222" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_22283_5836"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_22283_5836"
            result="shape"
          />
        </filter>
        <filter
          id={`${id}-filter5_d`}
          x="15.8891"
          y="18.7777"
          width="4.33322"
          height="4.33322"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="0.722222" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_22283_5836"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_22283_5836"
            result="shape"
          />
        </filter>
        <filter
          id={`${id}-filter6_d`}
          x="31.0556"
          y="30.3334"
          width="5.05539"
          height="5.05539"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="0.722222" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_22283_5836"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_22283_5836"
            result="shape"
          />
        </filter>
        <linearGradient
          id={`${id}-paint0_linear`}
          x1="9.38867"
          y1="9.38867"
          x2="9.38867"
          y2="42.6109"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FDE046" />
          <stop offset="1" stopColor="#F9B800" />
        </linearGradient>
        <linearGradient
          id={`${id}-paint1_linear`}
          x1="14.4443"
          y1="14.4443"
          x2="14.4443"
          y2="37.5554"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFF550" />
          <stop offset="1" stopColor="#FFD541" />
        </linearGradient>
        <linearGradient
          id={`${id}-paint2_linear`}
          x1="20.7776"
          y1="20.7773"
          x2="20.7776"
          y2="31.2223"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFC823" />
          <stop offset="1" stopColor="#FCA50E" />
        </linearGradient>
      </defs>
    </svg>
  )
}
const Memo = memo(SvgMedalReward)
export default Memo
