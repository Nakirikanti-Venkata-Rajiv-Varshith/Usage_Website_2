const RADIUS = 46;
const CIRC   = 2 * Math.PI * RADIUS; // ≈ 289

export function GaugeRing({ value = 0, maxVal = 100, color = '#00CCCC' }) {
  const pct    = Math.min(100, Math.max(0, (value / maxVal) * 100));
  const offset = CIRC * (1 - pct / 100);

  return (
    <svg
      viewBox="0 0 110 110"
      className="gauge-svg"
      aria-label={`${value} out of ${maxVal}`}
    >
      {/* Background track */}
      <circle
        cx="55" cy="55" r={RADIUS}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="7"
      />

      {/* Inner ring decoration */}
      <circle
        cx="55" cy="55" r="32"
        fill="none"
        stroke="rgba(255,255,255,0.03)"
        strokeWidth="1"
      />

      {/* Progress arc */}
      <circle
        cx="55" cy="55" r={RADIUS}
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={CIRC}
        strokeDashoffset={offset}
        transform="rotate(-90 55 55)"
        style={{
          transition: 'stroke-dashoffset 0.55s cubic-bezier(0.4,0,0.2,1)',
          filter:     `drop-shadow(0 0 6px ${color})`,
        }}
      />
    </svg>
  );
}
