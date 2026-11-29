import { useId, useState } from 'react';

/**
 * Interactive SVG Smooth Line & Gradient Area Chart (zero dependencies).
 * points: [{ label, value, detail? }]
 */
export default function AreaTrendChart({
  points = [],
  unit = '',
  color = 'var(--chart-primary)',
  height = 200,
  ariaLabel = 'Trend chart',
}) {
  const uid = useId().replace(/:/g, '');
  const [activeIdx, setActiveIdx] = useState(null);

  const width = 460;
  const pad = { top: 22, right: 24, bottom: 32, left: 40 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const maxRaw = Math.max(1, ...points.map((p) => p.value));
  const step = maxRaw <= 20 ? 5 : maxRaw <= 100 ? 25 : 50;
  const maxY = Math.ceil(maxRaw / step) * step;
  const ticks = [0, 0.5, 1].map((t) => Math.round(maxY * t));

  const coords = points.map((p, i) => {
    const x =
      points.length > 1
        ? pad.left + (i / (points.length - 1)) * innerW
        : pad.left + innerW / 2;
    const y = pad.top + innerH - (p.value / maxY) * innerH;
    return { ...p, x, y, idx: i };
  });

  // Smooth cubic bezier path
  const linePath = coords.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${pad.top + innerH} L ${coords[0].x} ${pad.top + innerH} Z`
      : '';

  const activePt = activeIdx !== null ? coords[activeIdx] : null;

  return (
    <div className="chart-box">
      <div style={{ position: 'relative' }}>
        <svg
          className="chart-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={ariaLabel}
        >
          <defs>
            <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.34" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {ticks.map((val) => {
            const y = pad.top + innerH - (val / maxY) * innerH;
            return (
              <g key={val}>
                <line
                  className="chart-grid-line"
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                />
                <text
                  className="chart-axis-text"
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                >
                  {val}
                  {unit}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill={`url(#area-${uid})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {activePt && (
            <line
              x1={activePt.x}
              x2={activePt.x}
              y1={pad.top}
              y2={pad.top + innerH}
              stroke={color}
              strokeOpacity="0.35"
              strokeDasharray="3 3"
            />
          )}

          {coords.map((pt) => {
            const isHot = activeIdx === pt.idx;
            return (
              <g
                key={pt.label}
                onMouseEnter={() => setActiveIdx(pt.idx)}
                onMouseLeave={() => setActiveIdx(null)}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
                <circle
                  className="chart-dot"
                  cx={pt.x}
                  cy={pt.y}
                  r={isHot ? 6.5 : 4.5}
                  fill="var(--color-surface-solid)"
                  stroke={color}
                  strokeWidth={isHot ? 3.5 : 2.5}
                />
                <text
                  className="chart-axis-text"
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>

        {activePt && (
          <div
            className="chart-tooltip"
            style={{
              left: `${(activePt.x / width) * 100}%`,
              top: `${Math.max(18, (activePt.y / height) * 100)}%`,
            }}
          >
            <div className="chart-tooltip__title">{activePt.label}</div>
            <div className="chart-tooltip__row">
              <span className="chart-tooltip__swatch" style={{ background: color }} />
              <strong>
                {activePt.value}
                {unit}
              </strong>
            </div>
            {activePt.detail && (
              <div style={{ marginTop: 2, opacity: 0.8 }}>{activePt.detail}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
