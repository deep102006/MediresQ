export default function CapacityBar({ label, used, total }) {
  const pct = total ? Math.round((used / total) * 100) : 0;
  const available = Math.max(0, total - used);

  const gradient =
    pct >= 90
      ? 'linear-gradient(90deg, #ef4444 0%, var(--color-critical) 100%)'
      : pct >= 70
        ? 'linear-gradient(90deg, #f59e0b 0%, var(--color-warning) 100%)'
        : 'linear-gradient(90deg, var(--color-accent-bright) 0%, var(--color-success) 100%)';

  return (
    <div>
      <div className="capacity__row-top">
        <span>{label}</span>
        <span className="muted tabular">
          {used}/{total} occupied · {available} free ({pct}%)
        </span>
      </div>
      <div
        className="capacity__track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} occupancy`}
      >
        <div className="capacity__fill" style={{ width: `${pct}%`, background: gradient }} />
      </div>
    </div>
  );
}
