import Icon from '../../../../../components/ui/Icon.jsx';

export default function ErOverviewCards({ capacity }) {
  const cards = [
    {
      label: 'Total ER Beds',
      value: capacity.erTotal,
      sub: `${capacity.erMaintenance} under maintenance`,
      icon: 'hospital',
      tone: 'accent',
    },
    {
      label: 'Available ER Beds',
      value: capacity.erAvailable,
      sub: 'Ready for assignment',
      icon: 'check',
      tone: 'success',
    },
    {
      label: 'Occupied ER Beds',
      value: capacity.erOccupied,
      sub: 'Active bay occupancy',
      icon: 'bed',
      tone: 'info',
    },
    {
      label: 'Reserved ER Beds',
      value: capacity.erReserved,
      sub: 'Held for incoming intake',
      icon: 'clock',
      tone: 'warning',
    },
    {
      label: 'Waiting for Assessment',
      value: capacity.erWaitingAssessment,
      sub: 'Awaiting initial triage',
      icon: 'siren',
      tone: capacity.erWaitingAssessment > 0 ? 'warning' : 'neutral',
    },
    {
      label: 'Under Treatment',
      value: capacity.erUnderTreatment,
      sub: 'Active emergency care',
      icon: 'pulse',
      tone: 'info',
    },
    {
      label: 'Critical ER Cases',
      value: capacity.erCriticalCases,
      sub: 'Highest operational priority',
      icon: 'shield',
      tone: capacity.erCriticalCases > 0 ? 'critical' : 'neutral',
    },
  ];

  return (
    <section className="er-kpi-grid" aria-label="Emergency room overview summary">
      {cards.map((c) => (
        <article key={c.label} className={`er-kpi er-kpi--${c.tone}`}>
          <div className="er-kpi__top">
            <span className="er-kpi__label">{c.label}</span>
            <span className="er-kpi__icon" aria-hidden="true">
              <Icon name={c.icon} size={16} />
            </span>
          </div>
          <div className="er-kpi__value">{c.value}</div>
          <div className="er-kpi__sub">{c.sub}</div>
        </article>
      ))}
    </section>
  );
}
