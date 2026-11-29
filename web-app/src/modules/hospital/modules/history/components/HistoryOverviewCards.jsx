import Icon from '../../../../../components/ui/Icon.jsx';

export default function HistoryOverviewCards({ summary }) {
  const cards = [
    {
      label: 'Total Historical Requests',
      value: summary.total,
      sub: 'Unified audit log records',
      icon: 'history',
      tone: 'accent',
    },
    {
      label: 'Accepted Requests',
      value: summary.accepted,
      sub: 'Confirmed hospital intake',
      icon: 'check',
      tone: 'success',
    },
    {
      label: 'Declined Requests',
      value: summary.declined,
      sub: 'Redirected with reason',
      icon: 'close',
      tone: 'critical',
    },
    {
      label: 'Cancelled Requests',
      value: summary.cancelled,
      sub: 'Withdrawn before intake',
      icon: 'clock',
      tone: 'warning',
    },
    {
      label: 'Expired Requests',
      value: summary.expired,
      sub: 'Timed out / auto-forwarded',
      icon: 'siren',
      tone: 'muted',
    },
    {
      label: 'Completed Cases',
      value: summary.completed,
      sub: 'Admitted, transferred or discharged',
      icon: 'shield',
      tone: 'info',
    },
  ];

  return (
    <section className="rh-kpi-grid" aria-label="Request history overview">
      {cards.map((c) => (
        <article key={c.label} className={`rh-kpi rh-kpi--${c.tone}`}>
          <div className="rh-kpi__top">
            <span className="rh-kpi__label">{c.label}</span>
            <span className="rh-kpi__icon" aria-hidden="true">
              <Icon name={c.icon} size={16} />
            </span>
          </div>
          <div className="rh-kpi__value">{c.value}</div>
          <div className="rh-kpi__sub">{c.sub}</div>
        </article>
      ))}
    </section>
  );
}
