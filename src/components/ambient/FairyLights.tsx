const COLORS = ["#ffd66b", "#ff5d6c", "#7fe3ff", "#9dff8a", "#ffa8e2"];
const SEG = 120;

/** A sagging string of twinkling bulbs across the top of the screen. */
export default function FairyLights({ className = "" }: { className?: string }) {
  const segments = 18;
  return (
    <div aria-hidden className={`pointer-events-none flex h-12 w-full overflow-hidden ${className}`}>
      {Array.from({ length: segments }, (_, s) => (
        <svg key={s} width={SEG} height="48" viewBox={`0 0 ${SEG} 48`} className="shrink-0">
          <path d={`M0 4 Q${SEG / 2} 30 ${SEG} 4`} fill="none" stroke="#2d3b2f" strokeWidth="1.5" />
          {[0.25, 0.5, 0.75].map((t, b) => {
            const x = SEG * t;
            const y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 30 + t * t * 4;
            const color = COLORS[(s * 3 + b) % COLORS.length];
            return (
              <g key={b} transform={`translate(${x} ${y}) rotate(${(b - 1) * 14})`}>
                <rect x="-2.5" y="-1" width="5" height="5" rx="1" fill="#3a4a3c" />
                <ellipse
                  cx="0"
                  cy="10"
                  rx="4"
                  ry="6.5"
                  fill={color}
                  className="bulb"
                  style={{ ["--glow" as string]: color, animationDelay: `${((s * 3 + b) * 0.37) % 2.4}s` }}
                />
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
}
