export default function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="section-header">
      <div className="section-header__left">
        <span className="section-header__bar" aria-hidden="true" />
        <div>
          <h2 className="section-header__title">{title}</h2>
          {subtitle && <p className="section-header__subtitle">{subtitle}</p>}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
