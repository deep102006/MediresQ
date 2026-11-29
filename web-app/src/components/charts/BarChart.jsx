import { useId, useState } from 'react';

/**
 * Interactive SVG Bar Chart (single or grouped series, zero dependencies).
 * data: [{ label, values: [{ key, label, value, color }], meta? }]
 * legend?: [{ key, label, color }]
 */
export default function BarChart({
  data = [],
  legend = [],
  unit = '',
  height = 220,
  ariaLabel = 'Bar chart',
}) {
  const uid = useId().replace(/:/g, '');
  const [hovered, setHovered] = useState(null);

  const width = 520;
  const pad = { top: 20, right: 16, bottom: 34, left: 42 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const maxRaw = Math.max(
    1,
    ...data.flatMap((d) => d.values.map((v) => v.value))
  );
  const step = maxRaw <= 20 ? 5 : maxRaw <= 100 ? 20 : maxRaw <= 200 ? 50 : 200;
  const maxY = Math.ceil(maxRaw / step) * step;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxY * t));

  const groupW = data.length > 0 ? innerW / data.length : innerW;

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
            {data.flatMap((d, di) =>
              d.values.map((v, vi) => (
                <linearGradient
                  key={`${di}-${vi}`}
                  id={`bar-${uid}-${di}-${vi}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={v.color} stopOpacity="0.96" />
                  <stop offset="100%" stopColor={v.color} stopOpacity="0.62" />
                </linearGradient>
              ))
            )}
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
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
                </text>
              </g>
            );
          })}

          {/* Bar Groups */}
          {data.map((group, gi) => {
            const count = group.values.length;
            const barGap = count > 1 ? 6 : 0;
            const maxGroupFill = Math.min(groupW * 0.66, count > 1 ? 66 : 44);
            const barW = (maxGroupFill - barGap * (count - 1)) / count;
            const startX = pad.left + gi * groupW + (groupW - maxGroupFill) / 2;
            const centerX = pad.left + gi * groupW + groupW / 2;

            return (
              <g
                key={group.label}
                onMouseEnter={() =>
                  setHovered({
                    group,
                    xPct: (centerX / width) * 100,
                    yPct:
                      ((pad.top +
                        innerH -
                        (Math.max(...group.values.map((v) => v.value)) / maxY) * innerH) /
                        height) *
                      100,
                  })
                }
                onMouseLeave={() => setHovered(null)}
              >
                {group.values.map((v, vi) => {
                  const barH = Math.max(4, (v.value / maxY) * innerH);
                  const x = startX + vi * (barW + barGap);
                  const y = pad.top + innerH - barH;
                  return (
                    <g key={v.key}>
                      <rect
                        className="chart-bar"
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx={6}
                        ry={6}
                        fill={`url(#bar-${uid}-${gi}-${vi})`}
                        opacity={hovered && hovered.group.label !== group.label ? 0.55 : 1}
                      />
                      {count === 1 && (
                        <text
                          className="chart-value-text"
                          x={x + barW / 2}
                          y={y - 6}
                          textAnchor="middle"
                        >
                          {v.value}
                          {unit}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text
                  className="chart-axis-text"
                  x={centerX}
                  y={height - 10}
                  textAnchor="middle"
                >
                  {group.label}
                </text>
              </g>
            );
          })}
        </svg>

        {hovered && (
          <div
            className="chart-tooltip"
            style={{ left: `${hovered.xPct}%`, top: `${Math.max(18, hovered.yPct)}%` }}
          >
            <div className="chart-tooltip__title">{hovered.group.label}</div>
            {hovered.group.values.map((v) => (
              <div className="chart-tooltip__row" key={v.key}>
                <span className="chart-tooltip__swatch" style={{ background: v.color }} />
                <span>{v.label}:</span>
                <strong>
                  {v.value}
                  {unit}
                </strong>
              </div>
            ))}
            {hovered.group.meta && (
              <div style={{ marginTop: 3, opacity: 0.78 }}>{hovered.group.meta}</div>
            )}
          </div>
        )}
      </div>

      {legend.length > 0 && (
        <div className="chart-legend">
          {legend.map((item) => (
            <span className="chart-legend__item" key={item.key}>
              <span className="chart-legend__dot" style={{ background: item.color }} />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
