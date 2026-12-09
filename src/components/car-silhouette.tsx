/** Decorative side view of a generic car. The body colour comes from `currentColor`. */
export function CarSilhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 220" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="305" cy="200" rx="270" ry="10" fill="black" opacity="0.12" />
      <path
        fill="currentColor"
        d="M40 150 L60 117 Q75 102 110 99 L190 93 Q232 60 290 55 L370 55 Q420 58 462 93 L530 103 Q562 110 565 132 L566 150 Q566 160 556 160 L500 160 A50 50 0 0 0 400 160 L210 160 A50 50 0 0 0 110 160 L50 160 Q40 160 40 150 Z"
      />
      <path fill="#0b0d10" opacity="0.75" d="M204 93 Q238 68 290 66 L326 66 L326 93 Z" />
      <path fill="#0b0d10" opacity="0.75" d="M338 66 L368 66 Q404 69 440 93 L338 93 Z" />
      <path stroke="black" strokeOpacity="0.25" strokeWidth="2" fill="none" d="M332 66 L332 158" />
      <rect x="540" y="112" width="20" height="8" rx="4" fill="#fff6d5" />
      <rect x="44" y="124" width="14" height="8" rx="4" fill="#ff5a4f" />
      {[160, 450].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="160" r="40" fill="#111418" />
          <circle cx={cx} cy="160" r="24" fill="#5b6470" />
          <circle cx={cx} cy="160" r="8" fill="#1d2228" />
        </g>
      ))}
    </svg>
  );
}
