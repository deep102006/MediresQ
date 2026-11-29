import Icon from './Icon.jsx';

export default function StatCard({ label, value, meta, icon, tone = 'accent' }) {
  return (
    <div className="card glass-surface ripple-card stat">
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        <span className={`stat__icon tone-${tone}`}>
          <Icon name={icon} size={19} />
        </span>
      </div>
      <div className="stat__value">{value}</div>
      {meta && (
        <div className="stat__footer">
          <span className="stat__meta">{meta}</span>
        </div>
      )}
    </div>
  );
}
