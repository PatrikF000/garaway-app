type IconProps = { size?: number; className?: string }

// Šipky ↗ ↘, tah v currentColor.
function Arrow({ size = 16, className, d }: IconProps & { d: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  )
}

export function ArrowUpRight(props: IconProps) {
  return <Arrow {...props} d="M4 12L12 4M5.5 4H12V10.5" />
}

export function ArrowDownRight(props: IconProps) {
  return <Arrow {...props} d="M4 4L12 12M12 5.5V12H5.5" />
}
