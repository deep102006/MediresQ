import { useState } from 'react';

/**
 * Interactive SVG Donut Chart (zero external dependencies).
 * segments: [{ label, value, color, detail? }]
 */
export default function DonutChart({
  segments = [],
  centerValue,
  centerLabel,
  ariaLabel = 'Distribution chart',
}) {
  const [activeIndex, setActiveIndex] = useState(null);

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const size = 176;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const arcs = segments.map((seg, idx) => {
    const fraction = total > 0 ? seg.value / total : 0;
    const dash = Math.max(0, fraction * circumference - 3);
    const offset = -cumulative * circumference;
    cumulative += fraction;
    return { ...seg, idx, fraction, pct: Math.round(fraction * 100), dash, offset };
  });

  const activeSeg = activeIndex !== null ? arcs[activeIndex] : null;

  return (
    <div className="donut-wrap">
      <div className="donut-svg-wrap">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={ariaLabel}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--chart-grid)"
            strokeWidth={strokeWidth}
          />
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {arcs.map((arc) => {
              const isActive = activeIndex === arc.idx;
              const isDimmed = activeIndex !== null && !isActive;
              return (
                <circle
                  key={arc.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${arc.dash} ${circumference}`}
                  strokeDashoffset={arc.offset}
                  strokeLinecap="round"
                  style={{
                    cursor: 'pointer',
                    opacity: isDimmed ? 0.42 : 1,
                    transition: 'stroke-width 0.2s ease, opacity 0.2s ease',
                  }}
                  onMouseEnter={() => setActiveIndex(arc.idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                />
              );
            })}
          </g>
        </svg>

        <div className="donut-center">
          <div className="donut-center__val">
            {activeSeg ? activeSeg.value : centerValue ?? total}
          </div>
          <div className="donut-center__label">
            {activeSeg ? `${activeSeg.label} (${activeSeg.pct}%)` : centerLabel || 'Total'}
          </div>
        </div>
      </div>

      <div className="donut-legend">
        {arcs.map((arc) => (
          <div
            key={arc.label}
            className={`donut-legend__row ${activeIndex === arc.idx ? 'is-active' : ''}`}
            onMouseEnter={() => setActiveIndex(arc.idx)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <span className="donut-legend__left">
              <span className="chart-legend__dot" style={{ background: arc.color }} />
              <span>{arc.label}</span>
            </span>
            <span className="chart-legend__val">
              {arc.value} <span className="muted" style={{ fontWeight: 500 }}>({arc.pct}%)</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
