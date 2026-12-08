interface ShirtIconProps {
  primary?: string;
  secondary?: string;
  label?: string;
  className?: string;
}

/** Simple shirt drawing painted with the team colors (used when there is no photo). */
export function ShirtIcon({
  primary = "#D1D5DB",
  secondary = "#9CA3AF",
  label = "Shirt",
  className,
}: ShirtIconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={label}>
      {/* Body + sleeves */}
      <path
        d="M30 10 L42 6 Q50 14 58 6 L70 10 L92 26 L82 42 L72 36 L72 92 L28 92 L28 36 L18 42 L8 26 Z"
        fill={primary}
        stroke="rgba(0,0,0,0.28)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Side panels */}
      <rect x="28" y="40" width="4" height="52" fill={secondary} />
      <rect x="68" y="40" width="4" height="52" fill={secondary} />
      {/* Cuffs */}
      <path d="M8 26 L11.6 23.4 L21.6 39.4 L18 42 Z" fill={secondary} />
      <path d="M92 26 L88.4 23.4 L78.4 39.4 L82 42 Z" fill={secondary} />
      {/* Collar */}
      <path d="M42 6 Q50 14 58 6 L60 6.7 Q50 19 40 6.7 Z" fill={secondary} />
    </svg>
  );
}
