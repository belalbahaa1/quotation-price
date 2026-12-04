export default function Logo({ size = 56, className = "" }) {
  // 3x3 grid logo inside a thin dark-bordered square:
  // Left column:   3 red squares (#C8102E)
  // Middle column: light ice-blue (top), red (center), light ice-blue (bottom)
  // Right column:  light ice-blue (top), light ice-blue (middle), green (bottom #15803D)
  const RED = "#C8102E";
  const ICE = "#C7DDF0";
  const GREEN = "#15803D";
  const BORDER = "#1E293B";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="REHAB EXCEPTION Logo"
      role="img"
    >
      {/* White square background with thin dark border */}
      <rect
        x="1"
        y="1"
        width="58"
        height="58"
        rx="2"
        fill="#FFFFFF"
        stroke={BORDER}
        strokeWidth="1.5"
      />

      {/* Left column (x=6): 3 red squares */}
      <rect x="6" y="6" width="14" height="14" rx="1" fill={RED} />
      <rect x="6" y="23" width="14" height="14" rx="1" fill={RED} />
      <rect x="6" y="40" width="14" height="14" rx="1" fill={RED} />

      {/* Middle column (x=23): ice-blue, red, ice-blue */}
      <rect x="23" y="6" width="14" height="14" rx="1" fill={ICE} />
      <rect x="23" y="23" width="14" height="14" rx="1" fill={RED} />
      <rect x="23" y="40" width="14" height="14" rx="1" fill={ICE} />

      {/* Right column (x=40): ice-blue, ice-blue, green */}
      <rect x="40" y="6" width="14" height="14" rx="1" fill={ICE} />
      <rect x="40" y="23" width="14" height="14" rx="1" fill={ICE} />
      <rect x="40" y="40" width="14" height="14" rx="1" fill={GREEN} />
    </svg>
  );
}
