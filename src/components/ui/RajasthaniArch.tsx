import React from "react";

/** Subtle decorative Rajasthani cusped arch divider between sections */
export function ArchDivider({ flip = false, color = "#FAF8F3" }: { flip?: boolean; color?: string }) {
  return (
    <div
      className={`pointer-events-none w-full overflow-hidden leading-none ${flip ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 56" fill="none" className="block h-8 w-full sm:h-12" preserveAspectRatio="none">
        <path
          d="M0 56V28C120 28 240 28 360 28C480 28 560 4 720 4C880 4 960 28 1080 28C1200 28 1320 28 1440 28V56H0Z"
          fill={color}
        />
        <path
          d="M360 28C480 28 560 4 720 4C880 4 960 28 1080 28"
          stroke="#C59326"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

/** Compact gold brand monogram inside a subtle Rajasthani arch */
export function BrandCrest({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="crestGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5EBC9" />
          <stop offset="50%" stopColor="#D4A837" />
          <stop offset="100%" stopColor="#A4741B" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#091326" stroke="url(#crestGold)" strokeWidth="2" />
      <path
        d="M16 50V29C16 20 22 15 32 10C42 15 48 20 48 29V50Z"
        fill="none"
        stroke="url(#crestGold)"
        strokeWidth="2"
      />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="24"
        fontWeight="700"
        fill="url(#crestGold)"
      >
        R
      </text>
    </svg>
  );
}
