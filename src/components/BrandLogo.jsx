import { useId } from "react";

/**
 * Custom luxury fintech vector mark for SnapProfit:
 * Dark-obsidian rounded square with brushed-gold metallic border,
 * golden camera viewfinder corner brackets, interlocking golden S curve,
 * and upward emerald-green profit growth arrow forming an 'S'.
 *
 * @param {{
 *   size?: number,
 *   className?: string,
 *   title?: string,
 * }} props
 */
export function BrandLogo({
  size = 36,
  className = "",
  title = "SnapProfit logo",
}) {
  const uid = useId().replace(/:/g, "");
  const bgId = `sp-bg-${uid}`;
  const sheenId = `sp-sheen-${uid}`;
  const goldBorderId = `sp-gold-border-${uid}`;
  const goldMetalId = `sp-gold-metal-${uid}`;
  const emeraldId = `sp-emerald-${uid}`;
  const emeraldSoftId = `sp-emerald-soft-${uid}`;
  const glowId = `sp-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={`shrink-0 ${className}`}
    >
      <title>{title}</title>
      <defs>
        <radialGradient id={bgId} cx="36%" cy="22%" r="86%">
          <stop offset="0%" stopColor="#1E2638" />
          <stop offset="48%" stopColor="#0F1521" />
          <stop offset="100%" stopColor="#070A10" />
        </radialGradient>

        <linearGradient id={sheenId} x1="16" y1="10" x2="104" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.14" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>

        <linearGradient id={goldBorderId} x1="10" y1="8" x2="110" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="22%" stopColor="#F59E0B" />
          <stop offset="52%" stopColor="#B45309" />
          <stop offset="78%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        <linearGradient id={goldMetalId} x1="24" y1="24" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="28%" stopColor="#F59E0B" />
          <stop offset="58%" stopColor="#C47E12" />
          <stop offset="82%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        <linearGradient id={emeraldId} x1="34" y1="86" x2="88" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="42%" stopColor="#10B981" />
          <stop offset="78%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#A7F3D0" />
        </linearGradient>

        <linearGradient id={emeraldSoftId} x1="48" y1="34" x2="72" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#10B981" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0.88" />
        </linearGradient>

        <filter id={glowId} x="-22%" y="-22%" width="144%" height="144%">
          <feGaussianBlur stdDeviation="2.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Rounded dark-obsidian squircle with brushed-gold metallic border */}
      <rect
        x="5"
        y="5"
        width="110"
        height="110"
        rx="28"
        fill={`url(#${bgId})`}
      />
      <rect
        x="5"
        y="5"
        width="110"
        height="110"
        rx="28"
        fill={`url(#${sheenId})`}
      />
      <rect
        x="5"
        y="5"
        width="110"
        height="110"
        rx="28"
        stroke={`url(#${goldBorderId})`}
        strokeWidth="3.2"
      />
      <rect
        x="9.5"
        y="9.5"
        width="101"
        height="101"
        rx="23.5"
        stroke="#FDE68A"
        strokeOpacity="0.1"
        strokeWidth="1"
      />

      {/* Stylized golden camera viewfinder corner brackets */}
      <g
        stroke={`url(#${goldMetalId})`}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M23 44 V32 C23 27 27 23 32 23 H44" />
        <path d="M76 23 H88 C93 23 97 27 97 32 V44" />
        <path d="M23 76 V88 C23 93 27 97 32 97 H44" />
        <path d="M76 97 H88 C93 97 97 93 97 88 V76" />
      </g>

      {/* Interlocking brushed-gold outer 'S' sweep */}
      <g
        stroke={`url(#${goldMetalId})`}
        strokeWidth="5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M72 28 H59 C43 28 35 42 43 56 C45 59 47.5 61.5 50 63" />
        <path d="M48 92 H61 C77 92 85 78 77 64 C75 61 72.5 58.5 70 57" />
      </g>

      {/* Inner translucent emerald 'S' arcs */}
      <g
        stroke={`url(#${emeraldSoftId})`}
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      >
        <path d="M68 38 H58 C49.5 38 48 49 55 54 C57.5 55.8 60.5 56.6 63 57.2" />
        <path d="M52 82 H62 C70.5 82 72 71 65 66 C62.5 64.2 59.5 63.4 57 62.8" />
      </g>

      {/* Subtle obsidian halo separating the arrow cleanly over the 'S' */}
      <path
        d="M34 83 L49.5 65.5 Q52.5 62.2 56.5 64.2 L59.8 65.8 Q63.8 67.8 66.8 63.8 L80 46.5"
        stroke="#0B0F17"
        strokeWidth="10.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Luminous emerald upward profit growth arrow */}
      <g filter={`url(#${glowId})`}>
        <path
          d="M34 83 L49.5 65.5 Q52.5 62.2 56.5 64.2 L59.8 65.8 Q63.8 67.8 66.8 63.8 L80 46.5"
          stroke={`url(#${emeraldId})`}
          strokeWidth="6.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M70.5 44 L88 35 L84.8 54 L78.8 48.2 Z"
          fill={`url(#${emeraldId})`}
          stroke="#A7F3D0"
          strokeOpacity="0.65"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M35 81.8 L49.5 65.5 Q52.5 62.2 56.5 64.2 L59.8 65.8 Q63.8 67.8 66.8 63.8 L79.5 47"
          stroke="#D1FAE5"
          strokeOpacity="0.48"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export default BrandLogo;
