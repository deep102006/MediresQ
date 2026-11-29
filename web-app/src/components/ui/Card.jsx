export default function Card({
  title,
  subtitle,
  action,
  flush = false,
  ripple = 'subtle',
  children,
  className = '',
}) {
  const rippleClass =
    ripple === true
      ? 'ripple-card'
      : ripple === 'subtle'
        ? 'ripple-card ripple-card--subtle'
        : '';

  return (
    <section className={`card glass-surface ${rippleClass} ${className}`.trim()}>
      {(title || action) && (
        <header className="card__header">
          <div>
            {title && <h3 className="card__title">{title}</h3>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {action && <div className="card__header-actions">{action}</div>}
        </header>
      )}
      <div className={flush ? 'card__body--flush' : 'card__body'}>{children}</div>
    </section>
  );
}
