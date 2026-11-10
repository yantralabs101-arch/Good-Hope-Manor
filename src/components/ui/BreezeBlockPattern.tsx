type BreezeBlockPatternProps = {
  id: string;
  className?: string;
};

export function BreezeBlockPattern({
  id,
  className = "",
}: BreezeBlockPatternProps) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      fill="none"
      focusable="false"
      viewBox="0 0 120 120"
    >
      <defs>
        <pattern
          height="40"
          id={id}
          patternUnits="userSpaceOnUse"
          width="40"
        >
          <rect
            height="32"
            rx="8"
            stroke="currentColor"
            strokeWidth="1.5"
            width="32"
            x="4"
            y="4"
          />
          <path
            d="M16 4v8a4 4 0 0 0 4 4h8m-24 8h8a4 4 0 0 1 4 4v8m8-24v8a4 4 0 0 1-4 4h-8m24 8h-8a4 4 0 0 0-4 4v8"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </pattern>
      </defs>
      <rect fill={`url(#${id})`} height="120" width="120" />
    </svg>
  );
}
