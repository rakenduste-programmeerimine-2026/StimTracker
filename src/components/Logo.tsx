// The StimTracker logo: a ring split into colourful slices with a pulse line
// in the middle. Drawn inline so it needs no extra request and stays sharp at
// every size. It always sits next to the written name, so screen readers skip
// it. The same drawing is the browser tab icon (src/app/icon.svg).
export default function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="512" height="512" rx="112" fill="#120F1A" />
      <g strokeWidth="14" strokeLinejoin="round">
        <path
          d="M271.9 51.6 A205.0 205.0 0 0 1 377.1 90.6 L319.0 164.6 A111.0 111.0 0 0 0 267.8 145.6Z"
          fill="#2BD9FF"
          stroke="#2BD9FF"
        />
        <path
          d="M401.3 111.4 A205.0 205.0 0 0 1 453.1 199.6 L361.8 222.4 A111.0 111.0 0 0 0 336.9 180.0Z"
          fill="#FF9A3D"
          stroke="#FF9A3D"
        />
        <path
          d="M459.4 230.8 A205.0 205.0 0 0 1 305.0 455.1 L285.6 363.0 A111.0 111.0 0 0 0 366.5 245.5Z"
          fill="#FF3FA4"
          stroke="#FF3FA4"
        />
        <path
          d="M273.5 460.2 A205.0 205.0 0 1 1 240.1 51.6 L244.2 145.6 A111.0 111.0 0 0 0 262.3 366.8Z"
          fill="#3DF58A"
          stroke="#3DF58A"
        />
      </g>
      <path
        d="M178 262 H222 L236 226 L254 300 L270 244 L280 262 H334"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
